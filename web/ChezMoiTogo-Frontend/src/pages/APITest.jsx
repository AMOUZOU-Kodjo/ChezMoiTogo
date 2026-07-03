// src/pages/APITest.jsx
import React, { useState } from 'react';
import * as api from '../api';

export const APITest = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const addResult = (label, data, success = true) => {
    setResults(prev => [...prev, { label, data, success, timestamp: new Date() }]);
  };

  const testDeleteProfilePhoto = async () => {
    setLoading(true);
    try {
      const result = await api.deleteProfilePhoto();
      addResult('Suppression photo de profil', result, !result.error);
    } catch (error) {
      addResult('Suppression photo de profil', error.message, false);
    }
    setLoading(false);
  };

  const testCreateAgency = async () => {
    setLoading(true);
    try {
      // Demander un fichier à l'utilisateur
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const result = await api.createAgency({
          nom: 'Mon Agence Test',
          description: 'Agence créée depuis l\'interface de test',
          logo: file
        });
        addResult('Création agence', result, !result.error);
        setLoading(false);
      };
      input.click();
    } catch (error) {
      addResult('Création agence', error.message, false);
      setLoading(false);
    }
  };

  const testDeleteListing = async () => {
    setLoading(true);
    try {
      const id = prompt('ID de l\'annonce à supprimer:');
      if (!id) return;
      
      const result = await api.deleteListing(parseInt(id));
      addResult(`Suppression annonce #${id}`, result, !result.error);
    } catch (error) {
      addResult('Suppression annonce', error.message, false);
    }
    setLoading(false);
  };

  const testDeleteUser = async () => {
    setLoading(true);
    try {
      const id = prompt('ID de l\'utilisateur à supprimer:');
      if (!id) return;
      
      const result = await api.deleteUser(parseInt(id));
      addResult(`Suppression utilisateur #${id}`, result, !result.error);
    } catch (error) {
      addResult('Suppression utilisateur', error.message, false);
    }
    setLoading(false);
  };

  const testAgencyVerification = async () => {
    setLoading(true);
    try {
      const id = prompt('ID de l\'agence à vérifier:');
      if (!id) return;
      
      const result = await api.verifyAgency(parseInt(id));
      addResult(`Vérification agence #${id}`, result, !result.error);
    } catch (error) {
      addResult('Vérification agence', error.message, false);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>🧪 Test API</h1>
      
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <button 
          onClick={testDeleteProfilePhoto} 
          disabled={loading}
          style={buttonStyle}
        >
          🗑️ Supprimer photo de profil
        </button>
        
        <button 
          onClick={testCreateAgency} 
          disabled={loading}
          style={buttonStyle}
        >
          🏢 Créer agence
        </button>
        
        <button 
          onClick={testDeleteListing} 
          disabled={loading}
          style={buttonStyle}
        >
          📄 Supprimer annonce
        </button>
        
        <button 
          onClick={testDeleteUser} 
          disabled={loading}
          style={buttonStyle}
        >
          👤 Supprimer utilisateur
        </button>
        
        <button 
          onClick={testAgencyVerification} 
          disabled={loading}
          style={buttonStyle}
        >
          ✅ Vérifier agence
        </button>
        
        <button 
          onClick={() => setResults([])} 
          style={{ ...buttonStyle, background: '#6c757d' }}
        >
          🗑️ Effacer résultats
        </button>
      </div>
      
      {loading && <div>⏳ Chargement...</div>}
      
      <div>
        <h2>Résultats ({results.length})</h2>
        {results.map((result, index) => (
          <div 
            key={index} 
            style={{
              padding: '10px',
              margin: '5px 0',
              borderRadius: '5px',
              background: result.success ? '#d4edda' : '#f8d7da',
              border: `1px solid ${result.success ? '#c3e6cb' : '#f5c6cb'}`
            }}
          >
            <strong>{result.label}</strong>
            <span style={{ marginLeft: '10px', fontSize: '0.8rem', color: '#6c757d' }}>
              {result.timestamp.toLocaleTimeString()}
            </span>
            <pre style={{ 
              margin: '5px 0 0 0', 
              padding: '5px', 
              background: 'rgba(0,0,0,0.05)',
              borderRadius: '3px',
              fontSize: '0.85rem',
              overflow: 'auto'
            }}>
              {JSON.stringify(result.data, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
};

const buttonStyle = {
  padding: '10px 15px',
  background: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
  fontSize: '14px'
};