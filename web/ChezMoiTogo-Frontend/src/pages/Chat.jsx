import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  MessageSquare, Send, ArrowLeft, User, LoaderCircle, Building, Home, MapPin,
  X, Check, CheckCheck, Search, MoreVertical, Reply,
  Trash2, Smile, Image, Mic, Music, StopCircle, Play, Pause, Download, ChevronDown
} from 'lucide-react'
import { getConversations, getMessages, sendMessage, startConversation, markConversationRead, deleteMessage, getListingPhoto, PHOTO_BASE } from '../api'
import useAuth from '../hooks/useAuth'
import { getEcho } from '../utils/echo'
import { playMessageSound, sendDesktopNotification } from '../utils/notifications'

const POLL_INTERVAL = 5000

/* ─── AudioPlayer ──────────────────────────────────────────────────────── */
const AudioPlayer = ({ src, mine }) => {
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [cur, setCur] = useState('0:00')
  const [dur, setDur] = useState('0:00')
  const ref = useRef(null)

  const fmt = (s) => {
    if (!s || !isFinite(s)) return '0:00'
    return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  }
  const toggle = () => { ref.current?.[playing ? 'pause' : 'play'](); setPlaying(p => !p) }
  const onTime = () => {
    const a = ref.current; if (!a) return
    if (isFinite(a.duration)) { setProgress((a.currentTime / a.duration) * 100); setDur(fmt(a.duration)) }
    setCur(fmt(a.currentTime))
  }
  const seek = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    if (ref.current && isFinite(ref.current.duration))
      ref.current.currentTime = ((e.clientX - r.left) / r.width) * ref.current.duration
  }
  const onEnd = () => { setPlaying(false); setProgress(0); setCur('0:00') }

  return (
    <div className={`flex items-center gap-2 p-2.5 rounded-2xl min-w-[200px] max-w-[260px] ${mine ? 'bg-gray-100/50' : 'bg-gray-100'}`}>
      <audio ref={ref} src={src} onTimeUpdate={onTime} onLoadedMetadata={onTime} onEnded={onEnd} />
      <button onClick={toggle} className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-none cursor-pointer ${mine ? 'bg-[#068374]  text-white' : 'bg-[#068374] text-white'}`}>
        {playing ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <div className="flex-1 min-w-0">
        <div className="h-1 bg-gray-300/60 rounded-full cursor-pointer relative" onClick={seek}>
          <div className="h-full rounded-full bg-current opacity-70" style={{ width: `${progress}%` }} />
        </div>
        <div className={`flex justify-between text-[10px] mt-1 ${mine ? 'text-white/60' : 'text-gray-400'}`}>
          <span>{cur}</span><span>{dur}</span>
        </div>
      </div>
      <a href={src} download target="_blank" rel="noreferrer" className={`p-1 border-none ${mine ? 'text-white/60' : 'text-gray-400'}`} onClick={e => e.stopPropagation()}>
        <Download size={13} />
      </a>
    </div>
  )
}

/* ─── Main Chat ─────────────────────────────────────────────────────────── */
export default function Chat({ embedded, pendingListing }) {
  const { user } = useAuth()
  const location = useLocation()

  /* state */
  const [conversations, setConversations] = useState([])
  const [activeConv, setActiveConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [newListing, setNewListing] = useState(pendingListing || location.state?.listing || null)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [view, setView] = useState('list')          // 'list' | 'chat'  (mobile state machine)
  const [toast, setToast] = useState(null)
  const [search, setSearch] = useState('')
  const [atBottom, setAtBottom] = useState(true)
  const [selectedMsg, setSelectedMsg] = useState(null)
  const [replyTo, setReplyTo] = useState(null)
  const [selFile, setSelFile] = useState(null)
  const [selPreview, setSelPreview] = useState(null)
  const [isRec, setIsRec] = useState(false)
  const [recDur, setRecDur] = useState(0)
  const [audioBlob, setAudioBlob] = useState(null)
  const [lightbox, setLightbox] = useState(null)
  const [showEmoji, setShowEmoji] = useState(false)
  const [sendingMedia, setSendingMedia] = useState(false)

  /* refs */
  const bottomRef = useRef(null)
  const scrollRef = useRef(null)
  const pollRef = useRef(null)
  const toastTimer = useRef(null)
  const inputRef = useRef(null)
  const fileRef = useRef(null)
  const audioFileRef = useRef(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const recTimer = useRef(null)

  /* ── helpers ── */
  const photoBase = (p) => {
    if (!p) return ''
    if (typeof p === 'string' && p.startsWith('http')) return p
    return `${PHOTO_BASE}/${String(p).replace(/^storage\//, '')}`
  }

  const otherUser = useCallback((conv) => {
    if (!conv) return { name: 'Inconnu' }
    if (conv.demandeur_id === user?.id) return conv.listing?.user || { name: 'Offreur' }
    return conv.demandeur || { name: 'Inconnu' }
  }, [user?.id])

  const displayName = (u) => {
    if (!u) return 'Inconnu'
    return u.name || `${u.prenom || ''} ${u.nom || ''}`.trim() || 'Inconnu'
  }

  const isMe = (msg) => msg.sender_id === user?.id

  const mediaUrl = (msg) => {
    for (const k of ['fichier_url', 'file_url', 'url']) if (msg[k]) return msg[k]
    for (const k of ['file_path', 'fichier']) {
      if (!msg[k]) continue
      return msg[k].startsWith('http') ? msg[k] : photoBase(msg[k])
    }
    if (msg.contenu?.startsWith('http')) return msg.contenu
    return null
  }

  const initials = (n) => n ? n.split(' ').map(x => x[0]).join('').toUpperCase().slice(0, 2) : '?'

  const userRole = (u) => {
    if (!u) return ''
    const t = u.user_type || u.type || u.role || ''
    if (t === 'agency' || t === 'agence') return 'Agence'
    if (t === 'offreur' || t === 'proprietaire' || t === 'owner') return 'Propriétaire'
    if (t === 'particulier') return 'Particulier'
    if (t === 'demandeur') return 'Demandeur'
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : ''
  }

  const timeAgo = (d) => {
    if (!d) return ''
    const diff = Date.now() - new Date(d)
    const m = Math.floor(diff / 60000), h = Math.floor(diff / 3600000), dd = Math.floor(diff / 86400000)
    if (m < 1) return 'maintenant'
    if (m < 60) return `${m}m`
    if (h < 24) return `${h}h`
    if (dd < 7) return `${dd}j`
    return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
  }

  const timeFmt = (d) => d ? new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''
  const fmtDur = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  const showToast = useCallback((msg, type = 'info') => {
    setToast({ msg, type }); clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 3500)
  }, [])

  /* ── data loaders ── */
  const loadConvs = useCallback(async () => {
    const data = await getConversations()
    setConversations(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  const loadMsgs = useCallback(async (id) => {
    const data = await getMessages(id)
    setMessages(Array.isArray(data) ? data : [])
  }, [])

  useEffect(() => { loadConvs() }, [loadConvs])

  /* ── scroll ── */
  const scrollDown = useCallback((smooth = true) => {
    bottomRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
  }, [])

  useEffect(() => { if (atBottom) scrollDown() }, [messages, atBottom, scrollDown])

  const onScroll = () => {
    const el = scrollRef.current; if (!el) return
    setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 80)
  }

  /* ── open conversation ── */
  const openConv = async (conv) => {
    setActiveConv(conv); setNewListing(null); setView('chat')
    await loadMsgs(conv.id)
    markConversationRead(conv.id).catch(() => {})
    // Clear local unread count immediately
    setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unread_count: 0 } : c))
    setAtBottom(true); setTimeout(() => { scrollDown(false); inputRef.current?.focus() }, 120)
  }

  /* ── realtime / polling ── */
  useEffect(() => {
    if (!activeConv) return
    loadMsgs(activeConv.id)
    const echo = getEcho()
    if (echo) {
      const ch = echo.private(`conversation.${activeConv.id}`)
      ch.listen('.message.created', (e) => {
        if (e.message?.sender_id !== user?.id) {
          setMessages(p => [...p, e.message]); loadConvs()
          showToast(`${e.message.sender?.name || 'Nouveau message'}`, 'msg')
          playMessageSound()
          sendDesktopNotification(e.message.sender?.name || 'Message', e.message.contenu || '', '/compte?tab=chat')
          setAtBottom(true); setTimeout(() => scrollDown(), 80)
        }
      })
      return () => ch.stopListening('.message.created')
    }
    pollRef.current = setInterval(() => { loadMsgs(activeConv.id); loadConvs() }, POLL_INTERVAL)
    return () => clearInterval(pollRef.current)
  }, [activeConv?.id, user?.id, loadMsgs, loadConvs, showToast, scrollDown])

  useEffect(() => {
    if (activeConv) return
    const echo = getEcho(); if (!echo) return
    const ch = echo.private(`user.${user?.id}`)
    ch.listen('.notification.sent', loadConvs)
    return () => ch.stopListening('.notification.sent')
  }, [user?.id, loadConvs, activeConv])

  /* ── send ── */
  const handleSend = async (e) => {
    e?.preventDefault()
    if (newListing) { await sendNew(); return }
    if (!activeConv) return
    const hasText = input.trim(); const hasFile = selFile; const hasAudio = audioBlob
    if (!hasText && !hasFile && !hasAudio) return

    const txt = input.trim(); setInput(''); setSending(true); setSendingMedia(true); setReplyTo(null)
    try {
      let file = null, type = 'texte'
      if (selFile) { file = selFile; type = selFile.type.startsWith('image/') ? 'photo' : 'audio' }
      else if (audioBlob) { file = new File([audioBlob], `vocal-${Date.now()}.webm`, { type: 'audio/webm' }); type = 'audio' }
      const msg = await sendMessage(activeConv.id, txt || '', file, type, replyTo?.id)
      setMessages(p => [...p, msg]); loadConvs()
      clearFile(); setAudioBlob(null); setAtBottom(true); setTimeout(() => scrollDown(), 80)
    } catch (err) {
      showToast(err.message || 'Erreur envoi', 'error'); if (txt) setInput(txt)
    } finally { setSending(false); setSendingMedia(false) }
  }

  const sendNew = async () => {
    setSending(true)
    try {
      const ownerId = newListing.user_id || newListing.user?.id
      if (user?.id === ownerId) { alert("Vous ne pouvez pas vous contacter."); setNewListing(null); setInput(''); return }
      const txt = input.trim()
      const conv = await startConversation(newListing.id)
      if (!conv?.id) throw new Error('Erreur conversation')
      setActiveConv(conv); setNewListing(null); setInput(''); setView('chat')
      await new Promise(r => setTimeout(r, 300))
      await sendMessage(conv.id, txt); await loadMsgs(conv.id); await loadConvs()
      setAtBottom(true); setTimeout(() => scrollDown(), 120)
    } catch (e) {
      alert(e.message === 'non_connecte' ? 'Connectez-vous pour envoyer un message.' : e.message || "Impossible de contacter l'offreur.")
    } finally { setSending(false) }
  }

  /* ── file ── */
  const onFileChange = (e) => {
    const f = e.target.files[0]; if (!f) return
    if (f.size > 10 * 1024 * 1024) { showToast('Fichier trop grand (max 10 Mo)', 'error'); return }
    setSelFile(f); setAudioBlob(null)
    setSelPreview(f.type.startsWith('image/') ? URL.createObjectURL(f) : null)
  }
  const clearFile = () => { setSelFile(null); setSelPreview(null); if (fileRef.current) fileRef.current.value = ''; if (audioFileRef.current) audioFileRef.current.value = '' }

  /* ── recording ── */
  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm'].find(m => MediaRecorder.isTypeSupported(m)) || ''
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : {})
      recorderRef.current = rec; chunksRef.current = []; setAudioBlob(null); setRecDur(0)
      rec.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      rec.onstop = () => { setAudioBlob(new Blob(chunksRef.current, { type: mime || 'audio/webm' })); stream.getTracks().forEach(t => t.stop()) }
      rec.start(250); setIsRec(true)
      recTimer.current = setInterval(() => setRecDur(p => { if (p >= 1800) { stopRec(); return p } return p + 1 }), 1000)
    } catch { alert('Autorisez le microphone.') }
  }
  const stopRec = () => {
    if (recorderRef.current?.state !== 'inactive') recorderRef.current?.stop()
    setIsRec(false); clearInterval(recTimer.current)
  }
  useEffect(() => () => clearInterval(recTimer.current), [])

  /* ── delete ── */
  const deleteMsg = async (msg) => {
    if (!confirm('Supprimer ce message ?')) return
    try { await deleteMessage(activeConv.id, msg.id); setMessages(p => p.filter(m => m.id !== msg.id)) }
    catch { alert('Impossible de supprimer') }
    setSelectedMsg(null)
  }

  /* ── misc ── */
  useEffect(() => {
    const pl = pendingListing || location.state?.listing || null
    if (pl) { setNewListing(pl); setView('chat') }
  }, [pendingListing])

  useEffect(() => {
    if (!selectedMsg) return
    const h = (e) => { if (!e.target.closest('[data-ctx]')) setSelectedMsg(null) }
    document.addEventListener('mousedown', h); document.addEventListener('touchstart', h)
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('touchstart', h) }
  }, [selectedMsg])


  const filtered = conversations.filter(c => {
    const n = displayName(otherUser(c)).toLowerCase()
    const t = c.listing?.title?.toLowerCase() || ''
    const s = search.toLowerCase()
    return n.includes(s) || t.includes(s)
  })

  const convUnread = (conv) => {
    if (conv.unread_count != null) return conv.unread_count
    const last = conv.last_message || conv.lastMessage
    return last && last.sender_id !== user?.id && !last.lu_at ? 1 : 0
  }

  const unreadTotal = conversations.reduce((s, c) => s + convUnread(c), 0)

  /* ── avatar ── */
  const Avatar = ({ u, size = 36, isOwn = false }) => {
    const photo = photoBase(u?.photo_url || u?.photo || u?.file_path || '')
    const name = displayName(u)
    const bg = isOwn ? 'bg-[#068374]' : 'bg-gray-200'
    const tx = isOwn ? 'text-white' : 'text-gray-600'
    return (
      <div style={{ width: size, height: size }} className={`rounded-full shrink-0 overflow-hidden flex items-center justify-center ${bg}`}>
        {photo ? <img src={photo} alt="" className="w-full h-full object-cover" /> : <span className={`text-xs font-bold ${tx}`}>{initials(name)}</span>}
      </div>
    )
  }

  /* ── guards ── */
  if (embedded && !user) return <div className="p-8 text-center text-gray-400 text-sm">Connectez-vous pour accéder à la messagerie.</div>
  if (!user) return (
    <section className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-xs">
        <div className="w-16 h-16 bg-[#068374] rounded-2xl flex items-center justify-center mx-auto mb-4"><MessageSquare className="h-8 w-8 text-white" /></div>
        <h2 className="text-xl font-bold mb-2 text-gray-900">Connectez-vous</h2>
        <p className="text-gray-500 text-sm mb-6">Accédez à vos messages en vous connectant.</p>
        <Link to="/connexion" className="px-6 py-3 bg-[#068374] text-white rounded-xl font-medium">Se connecter</Link>
      </div>
    </section>
  )

  /* ═══════════════════════════════════════════════════════════════════════
     RENDER
  ═══════════════════════════════════════════════════════════════════════ */
  const convList = (
    <div className="flex flex-col bg-white h-full">
      {/* Header list */}
      <div className="px-4 pt-safe pt-3 pb-3 bg-[#075E54] shrink-0">
        <div className="flex items-center justify-between mb-3">
          <span className="text-white font-semibold text-lg">Messages {unreadTotal > 0 && <span className="ml-1 text-xs bg-[#25D366] text-white px-1.5 py-0.5 rounded-full">{unreadTotal}</span>}</span>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher…"
            className="w-full pl-9 pr-4 py-2 rounded-full bg-white text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-40"><LoaderCircle className="h-6 w-6 animate-spin text-[#075E54]" /></div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 gap-3">
            <MessageSquare className="h-12 w-12 text-gray-200" />
            <p className="text-sm text-gray-400">{search ? 'Aucun résultat' : 'Aucune conversation'}</p>
            {!search && <p className="text-xs text-gray-300 text-center px-8">Contactez un offreur depuis une annonce pour démarrer</p>}
          </div>
        ) : filtered.map((conv) => {
          const other = otherUser(conv)
          const last = conv.last_message || conv.lastMessage
          const uCount = convUnread(conv)
          const active = activeConv?.id === conv.id
          return (
            <button key={conv.id} onClick={() => openConv(conv)}
              className={`w-full text-left flex items-center gap-3 px-4 py-3 border-b border-gray-100 transition-colors border-none ${active ? 'bg-[#ebebeb]' : 'bg-white active:bg-gray-100'}`}>
              <div className="relative shrink-0">
                <Avatar u={other} size={48} />
                {uCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-[#25D366] rounded-full border-2 border-white" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`text-sm truncate ${uCount > 0 ? 'font-bold text-gray-900' : 'font-medium text-gray-800'}`}>{displayName(other)}</p>
                  {uCount > 0 && (
                    <span className="shrink-0 bg-[#25D366] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-4.5 text-center leading-tight">
                      {uCount > 99 ? '99+' : uCount}
                    </span>
                  )}
                  <span className={`text-[10px] ml-auto shrink-0 ${uCount > 0 ? 'text-[#25D366] font-semibold' : 'text-gray-400'}`}>{timeAgo(last?.created_at)}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {userRole(other) && (
                    <span className="text-[12px] text-[#25D366] font-semibold">{userRole(other)}</span>
                  )}
                  <p className={`text-xs truncate ${uCount > 0 ? 'font-semibold text-gray-700' : 'text-gray-400'}`}>
                    {last?.type === 'photo' ? '📷 Photo' : last?.type === 'audio' ? '🎵 Vocal' : (last?.contenu || last?.body || conv.listing?.title || '—')}
                  </p>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )

  const chatView = (
    <div className="flex flex-col bg-[#efeae2] h-full">
      {/* ── Chat Header ── */}
      <div className="flex items-center gap-3 px-3 py-2 bg-[#075E54] shrink-0 pt-safe">
        <button onClick={() => { setView('list'); setActiveConv(null) }}
          className="p-1.5 rounded-full border-none text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0 -ml-1">
          <ArrowLeft className="h-5 w-5" />
        </button>

        {activeConv && (
          <>
            <div className="relative shrink-0">
              <Avatar u={otherUser(activeConv)} size={38} />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#25D366] rounded-full border-2 border-[#075E54]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium text-sm truncate">{displayName(otherUser(activeConv))}</p>
              <p className="text-white/60 text-[10px] truncate">
                {userRole(otherUser(activeConv)) || activeConv.listing?.title || '—'}
              </p>
            </div>
          </>
        )}

        {newListing && !activeConv && (
          <>
            <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center shrink-0">
              <Home className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium text-sm truncate">{newListing.title || 'Nouvelle conversation'}</p>
              <p className="text-white/60 text-[10px]">{newListing.user?.name || 'Offreur'}</p>
            </div>
          </>
        )}
      </div>

      {/* ── Messages ── */}
      <div ref={scrollRef} onScroll={onScroll} className="flex-1 overflow-y-auto px-3 py-3 space-y-1" style={{ WebkitOverflowScrolling: 'touch' }}>
        {/* Listing card */}
        {activeConv?.listing && (
          <div className="flex justify-center mb-3">
            <Link to={`/annonces/${activeConv.listing.id}`}
              className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-sm border border-gray-100/50 no-underline text-inherit max-w-xs w-full">
              {getListingPhoto(activeConv.listing) && (
                <img src={getListingPhoto(activeConv.listing)} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">{activeConv.listing.title || activeConv.listing.description?.slice(0, 40)}</p>
                <p className="text-[10px] text-[#068374] font-medium">{activeConv.listing.prix ? `${Number(activeConv.listing.prix).toLocaleString('fr-FR')} FCFA` : ''}</p>
              </div>
            </Link>
          </div>
        )}

        {/* newListing preview */}
        {newListing && !activeConv && (
          <div className="flex justify-center mb-4">
            <div className="bg-white rounded-2xl shadow-sm p-4 max-w-xs w-full text-center">
              {getListingPhoto(newListing) && (
                <img src={getListingPhoto(newListing)} alt="" className="w-16 h-16 rounded-xl object-cover mx-auto mb-2" />
              )}
              <p className="font-semibold text-sm text-gray-800">{newListing.title || 'Annonce'}</p>
              <p className="text-xs text-gray-400 mt-0.5">{newListing.user?.name || 'Offreur'}</p>
              <p className="text-xs text-gray-400 mt-2">Envoyez un message pour démarrer la conversation</p>
            </div>
          </div>
        )}

        {/* Date label */}
        {messages.length > 0 && (
          <div className="flex justify-center my-2">
            <span className="text-[10px] text-gray-500 bg-white/70 px-3 py-1 rounded-full shadow-sm">
              {new Date(messages[0]?.created_at).toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long' })}
            </span>
          </div>
        )}

        {/* Message bubbles */}
        {messages.map((msg) => {
          const mine = isMe(msg)
          const url = mediaUrl(msg)
          const isSel = selectedMsg?.id === msg.id
          return (
            <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'} items-end gap-1.5`}>
              {!mine && <Avatar u={msg.sender} size={28} />}

              <div data-ctx className={`relative max-w-[75%] ${mine ? '' : ''}`}
                onClick={() => setSelectedMsg(isSel ? null : msg)}
                onContextMenu={e => { e.preventDefault(); setSelectedMsg(isSel ? null : msg) }}>

                {/* Reply preview */}
                {msg.reply_to && (
                  <div className={`text-[10px] px-2 py-1 mb-0.5 rounded-lg border-l-2 border-[#068374] ${mine ? 'bg-[#0b7260] text-white/70' : 'bg-gray-200 text-gray-500'} truncate max-w-full`}>
                    <span className="font-semibold text-[#8bb567] block">{msg.reply_to.sender?.name || '—'}</span>
                    {msg.reply_to.type === 'photo' ? '📷 Photo' : msg.reply_to.type === 'audio' ? '🎵 Vocal' : msg.reply_to.contenu}
                  </div>
                )}

                <div className={`relative px-3 py-2 rounded-2xl shadow-sm ${
                  mine ? 'bg-[#dcf8d1] text-gray-900 rounded-br-sm' : 'bg-white text-gray-900 rounded-bl-sm'
                } ${isSel ? 'ring-2 ring-[#068374]/40 scale-[0.99]' : ''} transition-all`}>

                  {/* Sender name (groups / non-mine) */}
                  {!mine && <p className="text-[10px] font-semibold text-[#068374] mb-0.5">{msg.sender?.name}</p>}

                  {/* Content */}
                  {msg.type === 'photo' && url ? (
                    <div className="-mx-3 -mt-2 overflow-hidden rounded-t-2xl" onClick={e => { e.stopPropagation(); setLightbox(url) }}>
                      <img src={url} alt="Photo" className="max-w-55 max-h-65 w-full object-cover cursor-pointer" loading="lazy" />
                      {msg.contenu && !msg.contenu.startsWith('http') && <p className="px-3 pt-1.5 text-sm whitespace-pre-wrap">{msg.contenu}</p>}
                    </div>
                  ) : msg.type === 'audio' && url ? (
                    <AudioPlayer src={url} mine={mine} />
                  ) : msg.type === 'photo' ? (
                    <p className="text-sm italic text-gray-400">📷 Photo</p>
                  ) : msg.type === 'audio' ? (
                    <p className="text-sm italic text-gray-400">🎵 Vocal</p>
                  ) : (
                    <p className="text-sm whitespace-pre-wrap wrap-break-word leading-relaxed">{msg.contenu || msg.body}</p>
                  )}

                  {/* Time + status */}
                  <div className={`flex items-center gap-1 mt-0.5 ${mine ? 'justify-end' : 'justify-end'}`}>
                    <span className="text-[10px] text-gray-400">{timeFmt(msg.created_at)}</span>
                    {mine && (msg.lu_at ? <CheckCheck className="h-3 w-3 text-[#53bdeb]" /> : msg.read_at ? <CheckCheck className="h-3 w-3 text-[#53bdeb]" /> : <Check className="h-3 w-3 text-gray-400" />)}
                  </div>

                  {/* Tail */}
                  {mine
                    ? <span className="absolute -bottom-0 -right-1.5 w-3 h-3 overflow-hidden"><svg viewBox="0 0 10 10" className="fill-[#dcf8c6]"><path d="M0 0 Q10 0 10 10 L0 10Z" /></svg></span>
                    : <span className="absolute -bottom-0 -left-1.5 w-3 h-3 overflow-hidden"><svg viewBox="0 0 10 10" className="fill-white"><path d="M10 0 Q0 0 0 10 L10 10Z" /></svg></span>
                  }
                </div>

                {/* Context menu */}
                {isSel && (
                  <div data-ctx className={`absolute z-50 bottom-full mb-1 ${mine ? 'right-0' : 'left-0'} bg-white rounded-2xl shadow-2xl border border-gray-100 flex overflow-hidden`}>
                    <button onClick={e => { e.stopPropagation(); setReplyTo(msg); setSelectedMsg(null); setTimeout(() => inputRef.current?.focus(), 100) }}
                      className="flex flex-col items-center gap-0.5 px-4 py-2.5 hover:bg-gray-50 border-none cursor-pointer text-gray-700 text-[11px] font-medium">
                      <Reply className="h-4 w-4" />Répondre
                    </button>
                    <button onClick={e => { e.stopPropagation(); setInput(p => p + '❤️'); setSelectedMsg(null) }}
                      className="flex flex-col items-center gap-0.5 px-4 py-2.5 hover:bg-gray-50 border-none cursor-pointer text-gray-700 text-[11px] font-medium">
                      <span className="text-base">❤️</span>J'aime
                    </button>
                    {mine && (
                      <button onClick={e => { e.stopPropagation(); deleteMsg(msg) }}
                        className="flex flex-col items-center gap-0.5 px-4 py-2.5 hover:bg-red-50 border-none cursor-pointer text-red-500 text-[11px] font-medium">
                        <Trash2 className="h-4 w-4" />Sup.
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} className="h-2" />
      </div>

      {/* Scroll-to-bottom FAB */}
      {!atBottom && (
        <button onClick={() => { setAtBottom(true); scrollDown() }}
          className="absolute bottom-24 right-4 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center border border-gray-200 z-10">
          <ChevronDown className="h-5 w-5 text-gray-600" />
        </button>
      )}

      {/* ── Input bar ── */}
      <div className="bg-[#f0f0f0] shrink-0">
        {/* Reply strip */}
        {replyTo && (
          <div className="flex items-center gap-2 px-4 py-2 bg-white border-t border-gray-200">
            <div className="flex-1 min-w-0 border-l-4 border-[#068374] pl-2">
              <p className="text-[10px] font-semibold text-[#068374] truncate">{replyTo.sender?.name || 'Message'}</p>
              <p className="text-[11px] text-gray-500 truncate">{replyTo.type === 'photo' ? '📷 Photo' : replyTo.type === 'audio' ? '🎵 Vocal' : replyTo.contenu}</p>
            </div>
            <button onClick={() => setReplyTo(null)} className="p-1 border-none text-gray-400"><X className="h-4 w-4" /></button>
          </div>
        )}

        {/* File preview */}
        {(selFile || audioBlob) && (
          <div className="flex items-center gap-2 px-4 py-2 bg-white border-t border-gray-100">
            {selPreview
              ? <img src={selPreview} alt="" className="h-14 w-14 rounded-xl object-cover" />
              : audioBlob
                ? <div className="flex items-center gap-2 flex-1">
                    <div className="w-10 h-10 rounded-full bg-[#068374]/10 flex items-center justify-center"><Music className="h-5 w-5 text-[#068374]" /></div>
                    <audio controls src={URL.createObjectURL(audioBlob)} className="h-9 max-w-[180px]" />
                  </div>
                : <div className="flex items-center gap-2 text-sm text-gray-600 truncate flex-1"><Music className="h-4 w-4 shrink-0 text-gray-400" />{selFile.name}</div>
            }
            <button onClick={clearFile} className="p-1 rounded-full bg-red-100 border-none text-red-500 ml-auto"><X className="h-3.5 w-3.5" /></button>
          </div>
        )}

        {/* Main input row */}
        <div className="flex items-end gap-2 px-2 py-2">
          {/* Left icons */}
          <div className="flex items-center gap-0.5 shrink-0 pb-1.5">
            <button onClick={() => setShowEmoji(v => !v)} className="p-1.5 border-none text-gray-500"><Smile className="h-5 w-5" /></button>
            <button onClick={() => fileRef.current?.click()} className="p-1.5 border-none text-gray-500"><Image className="h-5 w-5" /></button>
          </div>

          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
          <input ref={audioFileRef} type="file" accept="audio/*" className="hidden" onChange={e => { const f = e.target.files[0]; if (f) { setSelFile(f); setSelPreview(null); setAudioBlob(null) } }} />

          {/* Text area */}
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              rows={1}
              onChange={e => {
                setInput(e.target.value)
                e.target.style.height = 'auto'
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
              }}
              onFocus={() => { setTimeout(() => { inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, 300) }}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
              placeholder={replyTo ? 'Votre réponse…' : 'Message…'}
              className="w-full resize-none rounded-3xl border border-gray-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#068374] placeholder:text-gray-400 leading-relaxed overflow-hidden"
              style={{ minHeight: 42, maxHeight: 120 }}
            />
          </div>

          {/* Right: mic or send */}
          <div className="pb-1">
            {!input.trim() && !selFile && !audioBlob ? (
              isRec ? (
                <button onClick={stopRec}
                  className="w-11 h-11 rounded-full bg-red-500 text-white flex items-center justify-center border-none cursor-pointer shrink-0 animate-pulse">
                  <StopCircle className="h-5 w-5" />
                </button>
              ) : (
                <button onClick={startRec}
                  className="w-11 h-11 rounded-full bg-[#075E54] text-white flex items-center justify-center border-none cursor-pointer shrink-0">
                  <Mic className="h-5 w-5" />
                </button>
              )
            ) : (
              <button
                onClick={() => handleSend()}
                disabled={sending}
                className="w-11 h-11 rounded-full bg-[#075E54] text-white flex items-center justify-center border-none cursor-pointer shrink-0 disabled:opacity-60 active:scale-95 transition-transform">
                {sending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Recording indicator */}
        {isRec && (
          <div className="flex items-center gap-2 px-4 pb-2 text-red-500">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-medium">{fmtDur(recDur)} — Enregistrement en cours…</span>
          </div>
        )}

        {/* Emoji picker */}
        {showEmoji && (
          <div className="px-3 pb-2 grid grid-cols-9 gap-1 max-h-36 overflow-y-auto">
            {['😀','😂','😍','🥰','😎','🤔','😢','😡','🎉','❤️','👍','👎','🙌','💪','🔥','⭐','✅','❌','🚀','💯','🙏','😴','🤣','😅','😊','😘','🥳','😜','😶','🤗'].map(e => (
              <button key={e} type="button" onClick={() => { setInput(p => p + e); setShowEmoji(false) }}
                className="text-xl w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-lg border-none cursor-pointer">
                {e}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  /* ══════════════════════════════════════
     LAYOUT — responsive
  ══════════════════════════════════════ */
  const content = (
    <div className="flex w-full overflow-hidden relative" style={{ height: 'var(--app-height, 100dvh)' }}>
      {/* Toast */}
      {toast && (
        <div className={`absolute top-16 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full text-white text-xs font-medium shadow-lg flex items-center gap-2 max-w-[85vw] ${toast.type === 'msg' ? 'bg-[#075E54]' : 'bg-gray-800'}`}>
          <MessageSquare className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{toast.msg}</span>
        </div>
      )}

      {/* Desktop: split pane | Mobile: single view */}
      {/* Sidebar — always visible on lg */}
      <div className={`
        ${view === 'list' ? 'flex' : 'hidden'} lg:flex
        flex-col w-full lg:w-[360px] lg:border-r border-gray-200 shrink-0 h-full
      `}>
        {convList}
      </div>

      {/* Chat pane */}
      <div className={`
        ${view === 'chat' ? 'flex' : 'hidden'} lg:flex
        flex-col flex-1 min-w-0 relative h-full
      `}>
        {activeConv || newListing ? chatView : (
          <div className="flex-1 flex items-center justify-center bg-[#f0f0f0]">
            <div className="text-center max-w-xs">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                <MessageSquare className="h-9 w-9 text-[#075E54]/40" />
              </div>
              <h3 className="text-base font-semibold text-gray-700 mb-1">ChezMoiTogo Messages</h3>
              <p className="text-xs text-gray-400">Sélectionnez une conversation</p>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="" className="max-w-[95vw] max-h-[95vh] object-contain rounded-lg" onClick={e => e.stopPropagation()} />
          <button onClick={() => setLightbox(null)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center border-none cursor-pointer">
            <X className="h-5 w-5" />
          </button>
          <a href={lightbox} download target="_blank" rel="noreferrer"
            className="absolute top-4 right-16 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center border-none cursor-pointer no-underline">
            <Download className="h-5 w-5" />
          </a>
        </div>
      )}
    </div>
  )

  if (embedded) return (
    <div style={{ height: 'var(--app-height, 100dvh)' }} className="overflow-hidden">
      {content}
    </div>
  )

  return (
    <section className="overflow-hidden bg-white" style={{ height: 'var(--app-height, 100dvh)' }}>
      {/* App bar — desktop only */}
      <div className="hidden lg:flex items-center gap-3 px-4 py-3 bg-[#075E54] shrink-0">
        <Link to="/" className="inline-flex items-center gap-2 no-underline">
          <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center text-white font-bold text-base">C</div>
          <span className="text-lg font-black"><span className="text-white">ChezMoi</span><span className="text-[#d55924]">Togo</span></span>
        </Link>
      </div>
      {content}
    </section>
  )
}