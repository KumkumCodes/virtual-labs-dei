// Custom service-worker additions for the Stored-Program Machine lab.
// Force immediate activation and claim clients so updates appear instantly without hard refresh.
self.skipWaiting();
workbox.core.clientsClaim();

// Use NetworkFirst for documents (HTML), scripts, and styles so local edits and rebuilds show immediately.
workbox.routing.registerRoute(
    ({request}) => request.destination === 'document' || request.destination === 'script' || request.destination === 'style',
    new workbox.strategies.NetworkFirst({
        cacheName: 'lab-dynamic-cache',
    })
);
