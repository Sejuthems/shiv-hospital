/* ====================================
   SHIV HOSPITAL - SERVICE WORKER
   Offline Support & Performance
   ==================================== */

   const CACHE_NAME = 'shiv-hospital-v1.0.0';
   const OFFLINE_URL = '/offline.html';
   
   // Files to cache for offline functionality
   const CACHE_FILES = [
       '/',
       '/index.html',
       '/styles.css',
       '/script.js',
       '/manifest.json',
       '/offline.html',
       // Add your logo and icon files here
       '/logo.png',
       '/icon-192x192.png',
       '/icon-512x512.png'
   ];
   
   // Critical resources that should always be cached
   const CRITICAL_RESOURCES = [
       '/',
       '/styles.css',
       '/script.js'
   ];
   
   // Install event - cache essential files
   self.addEventListener('install', (event) => {
       console.log('🏥 Shiv Hospital Service Worker installing...');
       
       event.waitUntil(
           caches.open(CACHE_NAME)
               .then((cache) => {
                   console.log('📦 Caching essential hospital files');
                   return cache.addAll(CACHE_FILES);
               })
               .then(() => {
                   console.log('✅ Hospital website cached successfully');
                   return self.skipWaiting();
               })
               .catch((error) => {
                   console.error('❌ Cache installation failed:', error);
               })
       );
   });
   
   // Activate event - clean up old caches
   self.addEventListener('activate', (event) => {
       console.log('🚀 Shiv Hospital Service Worker activating...');
       
       event.waitUntil(
           caches.keys()
               .then((cacheNames) => {
                   return Promise.all(
                       cacheNames.map((cacheName) => {
                           if (cacheName !== CACHE_NAME) {
                               console.log('🗑️ Removing old cache:', cacheName);
                               return caches.delete(cacheName);
                           }
                       })
                   );
               })
               .then(() => {
                   console.log('✅ Service Worker activated');
                   return self.clients.claim();
               })
       );
   });
   
   // Fetch event - serve cached content when offline
   self.addEventListener('fetch', (event) => {
       // Handle navigation requests
       if (event.request.mode === 'navigate') {
           event.respondWith(
               fetch(event.request)
                   .catch(() => {
                       return caches.open(CACHE_NAME)
                           .then((cache) => {
                               return cache.match('/') || cache.match('/offline.html');
                           });
                   })
           );
           return;
       }
   
       // Handle other requests
       event.respondWith(
           caches.match(event.request)
               .then((response) => {
                   // Return cached version if available
                   if (response) {
                       return response;
                   }
   
                   // Fetch from network
                   return fetch(event.request)
                       .then((response) => {
                           // Don't cache non-successful responses
                           if (!response || response.status !== 200 || response.type !== 'basic') {
                               return response;
                           }
   
                           // Clone the response
                           const responseToCache = response.clone();
   
                           // Cache the fetched resource
                           caches.open(CACHE_NAME)
                               .then((cache) => {
                                   cache.put(event.request, responseToCache);
                               });
   
                           return response;
                       })
                       .catch((error) => {
                           console.log('🌐 Network request failed:', error);
                           
                           // Return offline page for navigation requests
                           if (event.request.destination === 'document') {
                               return caches.match('/offline.html');
                           }
                           
                           throw error;
                       });
               })
       );
   });
   
   // Background sync for offline form submissions
   self.addEventListener('sync', (event) => {
       if (event.tag === 'hospital-contact-form') {
           event.waitUntil(processOfflineContactForm());
       }
   });
   
   // Process offline contact forms when connection is restored
   async function processOfflineContactForm() {
       try {
           const db = await openDB();
           const forms = await getAllOfflineForms(db);
           
           for (const form of forms) {
               try {
                   // Process the form submission
                   await submitContactForm(form.data);
                   
                   // Remove from offline storage
                   await deleteOfflineForm(db, form.id);
                   
                   console.log('✅ Offline form submitted successfully');
               } catch (error) {
                   console.error('❌ Failed to submit offline form:', error);
               }
           }
       } catch (error) {
           console.error('❌ Background sync failed:', error);
       }
   }
   
   // Push notification handler for appointment reminders
   self.addEventListener('push', (event) => {
       const options = {
           body: event.data ? event.data.text() : 'आपका अपॉइंटमेंट याद रखें!',
           icon: '/icon-192x192.png',
           badge: '/icon-72x72.png',
           vibrate: [200, 100, 200],
           data: {
               dateOfArrival: Date.now(),
               primaryKey: 1
           },
           actions: [
               {
                   action: 'call',
                   title: 'कॉल करें',
                   icon: '/call-icon.png'
               },
               {
                   action: 'whatsapp',
                   title: 'व्हाट्सऐप',
                   icon: '/whatsapp-icon.png'
               }
           ]
       };
   
       event.waitUntil(
           self.registration.showNotification('शिव हॉस्पिटल', options)
       );
   });
   
   // Handle notification clicks
   self.addEventListener('notificationclick', (event) => {
       event.notification.close();
   
       if (event.action === 'call') {
           // Open phone dialer
           event.waitUntil(
               clients.openWindow('tel:+919549990488')
           );
       } else if (event.action === 'whatsapp') {
           // Open WhatsApp
           event.waitUntil(
               clients.openWindow('https://wa.me/919549990488?text=नमस्ते%2C%20मुझे%20अपॉइंटमेंट%20के%20बारे%20में%20बात%20करनी%20है')
           );
       } else {
           // Default action - open website
           event.waitUntil(
               clients.openWindow('/')
           );
       }
   });
   
   // Handle message events from main thread
   self.addEventListener('message', (event) => {
       if (event.data && event.data.type === 'SKIP_WAITING') {
           self.skipWaiting();
       }
       
       if (event.data && event.data.type === 'GET_VERSION') {
           event.ports[0].postMessage({version: CACHE_NAME});
       }
   });
   
   // Emergency contact helper functions
   self.addEventListener('message', (event) => {
       if (event.data && event.data.type === 'EMERGENCY_CALL') {
           // Log emergency call for analytics
           console.log('🚨 Emergency call initiated from Service Worker');
           
           // You can add emergency call logging here
           event.ports[0].postMessage({success: true});
       }
   });
   
   // Utility functions for IndexedDB (offline form storage)
   function openDB() {
       return new Promise((resolve, reject) => {
           const request = indexedDB.open('ShivHospitalDB', 1);
           
           request.onerror = () => reject(request.error);
           request.onsuccess = () => resolve(request.result);
           
           request.onupgradeneeded = (event) => {
               const db = event.target.result;
               if (!db.objectStoreNames.contains('offlineForms')) {
                   db.createObjectStore('offlineForms', { keyPath: 'id', autoIncrement: true });
               }
           };
       });
   }
   
   function getAllOfflineForms(db) {
       return new Promise((resolve, reject) => {
           const transaction = db.transaction(['offlineForms'], 'readonly');
           const store = transaction.objectStore('offlineForms');
           const request = store.getAll();
           
           request.onerror = () => reject(request.error);
           request.onsuccess = () => resolve(request.result);
       });
   }
   
   function deleteOfflineForm(db, id) {
       return new Promise((resolve, reject) => {
           const transaction = db.transaction(['offlineForms'], 'readwrite');
           const store = transaction.objectStore('offlineForms');
           const request = store.delete(id);
           
           request.onerror = () => reject(request.error);
           request.onsuccess = () => resolve(request.result);
       });
   }
   
   async function submitContactForm(formData) {
       // In a real implementation, this would submit to your backend
       // For now, we'll just log it
       console.log('📝 Submitting contact form:', formData);
       
       // You can implement actual form submission here
       // Example: await fetch('/api/contact', { method: 'POST', body: formData });
       
       return Promise.resolve();
   }
   
   // Performance monitoring
   self.addEventListener('fetch', (event) => {
       const startTime = Date.now();
       
       event.respondWith(
           fetch(event.request)
               .then((response) => {
                   const endTime = Date.now();
                   console.log(`⚡ Resource loaded in ${endTime - startTime}ms: ${event.request.url}`);
                   return response;
               })
               .catch((error) => {
                   console.log(`❌ Failed to load: ${event.request.url}`);
                   throw error;
               })
       );
   });
   
   // Medical-specific optimizations
   const MEDICAL_PRIORITY_ROUTES = [
       '/emergency',
       '/#contact',
       'tel:+919549990488',
       'https://wa.me/919549990488'
   ];
   
   // Preload critical medical resources
   self.addEventListener('fetch', (event) => {
       if (MEDICAL_PRIORITY_ROUTES.some(route => event.request.url.includes(route))) {
           event.respondWith(
               caches.match(event.request)
                   .then((response) => {
                       // Always try network first for medical emergency routes
                       return fetch(event.request).catch(() => response);
                   })
           );
       }
   });
   
   console.log('🏥 Shiv Hospital Service Worker loaded successfully!');