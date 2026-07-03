// src/test-api.js
// Script de test pour l'API - À exécuter dans la console du navigateur

import * as api from './api';

/**
 * Testeur API complet
 */
class APITester {
  constructor() {
    this.results = [];
    this.testUser = {
      email: 'test@example.com', // À remplacer par vos identifiants
      password: 'password123'
    };
  }

  async runAllTests() {
    console.log('🚀 Démarrage des tests API...\n');
    
    await this.testAuth();
    await this.testProfilePhoto();
    await this.testAgency();
    await this.testListings();
    await this.testModeration();
    
    this.printSummary();
  }

  async testAuth() {
    console.log('📋 Test Authentification...');
    
    try {
      // Login
      const login = await api.loginWithPassword(
        this.testUser.email, 
        this.testUser.password
      );
      this.logResult('Login', login);
      
      if (login.error) {
        console.warn('⚠️  Login échoué, les tests suivants pourraient échouer');
        return;
      }
      
      // Test logout
      const logout = await api.logout();
      this.logResult('Logout', logout);
      
      // On se reconnecte pour les autres tests
      await api.loginWithPassword(this.testUser.email, this.testUser.password);
      
    } catch (error) {
      this.logError('Auth', error);
    }
  }

  async testProfilePhoto() {
    console.log('📷 Test Photo de profil...');
    
    try {
      // Supprimer la photo
      const deletePhoto = await api.deleteProfilePhoto();
      this.logResult('Delete Profile Photo', deletePhoto);
      
      // Noter : Pour tester l'upload, il faut un fichier
      // On ne peut pas facilement le faire via script
      
    } catch (error) {
      this.logError('Profile Photo', error);
    }
  }

  async testAgency() {
    console.log('🏢 Test Agence...');
    
    try {
      // Créer une agence (sans logo pour le test)
      const create = await api.createAgency({
        nom: 'Agence Test ' + Date.now(),
        description: 'Agence créée par test automatique'
      });
      this.logResult('Create Agency', create);
      
      // Si création réussie, tester la mise à jour
      if (!create.error && create.agence) {
        const update = await api.updateAgency({
          nom: 'Agence Test Modifiée',
          description: 'Description modifiée'
        });
        this.logResult('Update Agency', update);
        
        // Tester la récupération
        const get = await api.getMyAgency();
        this.logResult('Get Agency', get);
      }
      
    } catch (error) {
      this.logError('Agency', error);
    }
  }

  async testListings() {
    console.log('📄 Test Listings...');
    
    try {
      // Récupérer les annonces de l'utilisateur
      const myListings = await api.getMyListings();
      this.logResult('Get My Listings', myListings);
      
      // Si des annonces existent, tester la suppression sur la première
      if (myListings && myListings.length > 0) {
        const listingId = myListings[0].id;
        console.log(`  ➜ Test suppression annonce #${listingId}`);
        
        const deleteResult = await api.deleteListing(listingId);
        this.logResult(`Delete Listing #${listingId}`, deleteResult);
      } else {
        console.log('  ➜ Aucune annonce à supprimer pour le test');
      }
      
    } catch (error) {
      this.logError('Listings', error);
    }
  }

  async testModeration() {
    console.log('🛡️ Test Modération...');
    
    try {
      // Tester la suppression d'utilisateur (uniquement si admin)
      // Commenté par sécurité - Décommentez si vous êtes admin
      /*
      const deleteUser = await api.deleteUser(1);
      this.logResult('Delete User', deleteUser);
      */
      console.log('  ➜ Test deleteUser commenté (réservé admin)');
      
    } catch (error) {
      this.logError('Moderation', error);
    }
  }

  logResult(label, result) {
    const success = !result?.error;
    const emoji = success ? '✅' : '❌';
    console.log(`${emoji} ${label}:`, result);
    this.results.push({ label, success, result });
  }

  logError(label, error) {
    console.error(`❌ ${label} - Erreur:`, error);
    this.results.push({ label, success: false, error: error.message });
  }

  printSummary() {
    console.log('\n📊 RÉSUMÉ DES TESTS');
    console.log('='.repeat(50));
    
    const total = this.results.length;
    const passed = this.results.filter(r => r.success).length;
    const failed = total - passed;
    
    console.log(`✅ Réussis: ${passed}`);
    console.log(`❌ Échoués: ${failed}`);
    console.log(`📈 Total: ${total}`);
    console.log(`🎯 Taux de succès: ${Math.round((passed/total)*100)}%`);
    
    if (failed > 0) {
      console.log('\n⚠️  Tests échoués:');
      this.results.filter(r => !r.success).forEach(r => {
        console.log(`  - ${r.label}: ${r.error || 'Erreur inconnue'}`);
      });
    }
  }
}

// Exécuter les tests
const tester = new APITester();
await tester.runAllTests();

// Exporter pour utilisation dans la console
window.APITester = tester;