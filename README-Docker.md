# Food Delivery Website

## Run locally with Docker

Install Docker Desktop, then run from this folder:

```powershell
docker compose up --build
```

Open the frontend at http://localhost:3000. The API runs on port 5001, and MongoDB stores data in the `mongo-data` Docker volume.

Optional integration keys can be set in a root `.env` file copied from `.env.example`. In local development, verification emails are printed in backend logs when `BREVO_API_KEY` is empty. Online payments require Razorpay keys.

To stop the containers, press `Ctrl+C` or run `docker compose down`. To delete the database volume too, run `docker compose down -v`.

## Render deployment

Deploy `backend1` as a Node web service and `frontend1` as a static site. Use MongoDB Atlas for the Render database and set `MONGO_URI` on the backend service. Set `CLIENT_URL` on the backend and `VITE_API_BASE_URL` and `VITE_SOCKET_URL` on the frontend to their Render service URLs. Keep secrets in Render Environment settings; never commit `.env` files.

Frontend source files restored from the upstream project at https://github.com/monish8805/full-stack-Food-website.
