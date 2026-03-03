# REGLAS PARA BBDD FIREBASE

rules_version = '2';
service cloud.firestore {
match /databases/{database}/documents {

    // --- Reglas para USUARIOS ---
    match /USUARIOS/{uid} {
      function validarCreacion(){
        let incomingData = request.resource.data;
        let camposPermitidos = ['uid', 'username', 'created', 'badges', 'posts', 'photourl'];
        return incomingData.keys().hasOnly(camposPermitidos)
            && incomingData.uid == request.auth.uid
            && incomingData.username is string && incomingData.username.size() <= 30 && incomingData.username.size() > 2
            && incomingData.username.matches('^[^\\s]+$') && incomingData.username == incomingData.username.lower()
            && incomingData.badges is list && incomingData.badges.size() == 5
            && incomingData.created == request.time;
      }

      function validarUpdateBadges(){
        let incomingData = request.resource.data;
        let storedData = resource.data;
        let affectedKeys = incomingData.diff(storedData).affectedKeys();
        return affectedKeys.hasOnly(['badges', 'badgesupdated'])
            && incomingData.badges is list
            && incomingData.badges.size() == 5 && incomingData.badgesupdated == request.time
            && (!('badgesupdated' in storedData) || request.time > storedData.badgesupdated + duration.value(3, 'd'));
      }
      function validarUpdatePhoto(){
        let incomingData = request.resource.data;
        let storedData = resource.data;
        let affectedKeys = incomingData.diff(storedData).affectedKeys();
        return affectedKeys.hasOnly(['photourl', 'photoupdated']) && incomingData.photoupdated == request.time && (!('photoupdated' in storedData) || request.time > storedData.photoupdated + duration.value(3, 'd'));
      }

      allow read: if true;
      allow delete: if request.auth != null && request.auth.uid == uid;

      allow create: if request.auth != null && validarCreacion();
      allow update: if request.auth != null && request.auth.uid == uid && (validarUpdateBadges() || validarUpdatePhoto());
    }

    // --- Reglas para NOMBRES ---
    match /NOMBRES/{nombre} {
      allow read: if true;
      allow create: if request.auth != null && request.resource.data.uid == request.auth.uid;
      allow update, delete: if request.auth != null && resource.data.uid == request.auth.uid;
    }

    // --- Reglas para SOCIAL GRAPH ---
    match /USUARIOS/{uid}/relationships/social_graph {

      function isOwner() {
        return request.auth != null && request.auth.uid == uid;
      }

      function getAffectedKeys() {
        return request.resource.data.diff(resource == null ? {} : resource.data).affectedKeys();
      }

      allow read: if request.auth != null;

      allow write: if request.auth != null && (
        // CASO A: Escribo en MI PROPIO grafo (Sin cambios)
        (isOwner() && getAffectedKeys().size() == 1) ||

        // CASO B: Escribo en el grafo de OTRA PERSONA
        (!isOwner() && getAffectedKeys().hasOnly([request.auth.uid]) && (
          // 1. ENVIAR SOLICITUD
          (resource == null || !(request.auth.uid in resource.data)
            ? request.resource.data[request.auth.uid].status == 'pending_received'
            : (
                // 2. ACEPTAR SOLICITUD
                (resource.data[request.auth.uid].status == 'pending_sent' &&
                 request.resource.data[request.auth.uid].status == 'accepted') ||

                // 3. ACTUALIZAR LASTUPDATED
                // Si yo ya existo en su lista, permito actualizar solo lastUpdated manteniendo el resto igual
                (request.auth.uid in resource.data &&
                 request.resource.data[request.auth.uid].diff(resource.data[request.auth.uid]).affectedKeys().hasOnly(['lastUpdated']))
                 ||
                 // 4. ACTUALIZAR FOTO
                 (request.auth.uid in resource.data &&
                 request.resource.data[request.auth.uid].diff(resource.data[request.auth.uid]).affectedKeys().hasOnly(['photourl']))
            )
          ) ||
          // 4. BORRAR AMIGO
          (!(request.auth.uid in request.resource.data))
        ))
      );
    }

}
}
