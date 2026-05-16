# GPS Tracking Project

Projet complet de traçage GPS comprenant une application Android, un backend Node.js, un frontend React et un déploiement Docker.

## Structure du projet

- `android-app/` : Application Android en Kotlin avec suivi en arrière-plan.
- `backend/` : API REST Node.js + Express avec PostgreSQL.
- `frontend/` : Dashboard Web React + Leaflet.
- `docker/` : Configuration Nginx et orchestration Docker.

## Déploiement

1. Modifier `yourdomain.com` dans `docker/nginx.conf` et `docker-compose.yml`.
2. Pour le premier lancement (SSL bootstrapping) :
   ```bash
   mkdir -p docker/certbot/conf/live/yourdomain.com
   openssl req -x509 -nodes -newkey rsa:2048 -days 1 \
     -keyout docker/certbot/conf/live/yourdomain.com/privkey.pem \
     -out docker/certbot/conf/live/yourdomain.com/fullchain.pem \
     -subj '/CN=localhost'
   ```
3. Lancer les services :
   ```bash
   docker-compose up -d
   ```
4. Une fois Nginx lancé, Certbot pourra obtenir les vrais certificats.

## Application Android

- L'ID unique utilisé est l'`ANDROID_ID`.
- L'intervalle de mise à jour est de 30 secondes.
- Configurer l'URL du serveur dans `android-app/app/src/main/kotlin/com/example/gpstracker/Config.kt`.
