# newsroom ![IMG](https://hackatime-badge.hackclub.com/U08RJ1PEM7X/newsroom)
A powerful platform for journalists that makes planning and writing easier, with features for interviews, article management, and work across a large number of staff.

<a href="https://notbyai.fyi" target="_blank">
  <img src="public/not-by-ai.svg" alt="Developed by a human, not by AI!">
</a>

## Features
-

## Hosted Instance
I provide my own Newsroom instance, [newsroom.novatea.dev](https://newsroom.novatea.dev), free of charge. You can use this instance to host your own papers and their content, as well as evaluating Newsroom. You must abide by and agree to the [terms](https://newsroom.novatea.dev/terms) and [privacy policy](https://newsroom.novatea.dev/privacy) when using this hosted instance. If you need support for this instance, you may email `newsroom [at] novatea [dot] dev`. It is moderated and run by me.

## Self-Hosting
For now, only instructions for hosting Newsroom in Docker are provided. While it is technically possible to run it outside of Docker, it is not recommended and not supported. I suggest opening a notepad window to store the values below and what they are used for!
### Database
Newsroom requires a PostgreSQL database. How you deploy this is up to you (you can put it within Docker, on your server itself, or have a third party service host it). \
Get your PostgreSQL credentials and create a "connection string" using the following format: `postgres://<user>:<password>@<host>:<port>/<database>`. This is your `DATABASE_URL` value.
### Authentication
For user authentication to work properly (required for the app to function), you need to get two values:
- `BETTER_AUTH_URL`: The URL of your app, something like `https://newsroom.example.com`.
- `BETTER_AUTH_SECRET`: A random value used to encrypt session data. Generate one with `openssl rand -hex 31` in a Linux terminal!
### Google
Newsroom allows using Google for authentication and lets users link Google Docs files to articles.
While the app will theoretically work without these, I highly recommend getting them.
1. Create a project on [console.cloud.google.com](https://console.cloud.google.com).
2. Go to `APIs & Services` -> `Credentials` and create OAuth credentials. Once you fill out the information it requests, you will get a client ID and client secret. These are, unsurprisingly, your `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` values later.
3. Go to the `Enabled APIs & Services` tab, click the button to enable an API, and enable the following APIs (you'll probably need to search these):
  - Google Picker API
  - Google Drive API
  - Google People API
4. Go back to the `Credentials` tab and create an API key. Make it restricted to the Google Drive and Google Picker APIs, and restrict it to your app domain with `/*` at the end (like `https://newsroom.example.com/*`). The key it returns is your `GOOGLE_KEY` value.
5. Click the "Google Cloud" text at the top-left corner, then copy your Project Number. This is your `GOOGLE_APP_ID` value.
### Deploying!
#### Using Docker Compose
Create a file named `compose.yml` in a folder. \
Enter the following content into it, filling in placeholders with values from the previous steps:
```yaml
services:
  newsroom:
    image: ghcr.io/aelithron/newsroom:latest
    container_name: newsroom
    restart: unless-stopped
    environment:
      # Fill these in using the values from the previous steps.
      DATABASE_URL: ""
      BETTER_AUTH_URL: ""
      BETTER_AUTH_SECRET: ""
      GOOGLE_CLIENT_ID: ""
      GOOGLE_CLIENT_SECRET: ""
      GOOGLE_KEY: ""
      GOOGLE_APP_ID: ""
    volumes:
      - ./config:/config
    ports:
      - 3000:3000
```
Then, run `docker compose up -d` and point your reverse proxy software (NGINX, Caddy, Apache, etc) at port 3000.
#### Using `docker run`
Run the following command **after filling in placeholders**:
```sh
docker run -d \
  --name newsroom \
  -p 3000:3000 \
  -e DATABASE_URL="" \
  -e BETTER_AUTH_URL="" \
  -e BETTER_AUTH_SECRET="" \
  -e GOOGLE_CLIENT_ID="" \
  -e GOOGLE_CLIENT_SECRET="" \
  -e GOOGLE_KEY="" \
  -e GOOGLE_APP_ID="" \
  -v "$(pwd)/config:/config" \
  --restart unless-stopped \
  ghcr.io/aelithron/newsroom:latest
```
Then, point your reverse proxy software (NGINX, Caddy, Apache, etc) at port 3000.
### Configuring
If you would like to adjust the maximum length limits, or add a terms of service or privacy policy, you can edit the file in your instance folder named `config.yml` (under the `config/` folder). Changes will be applied instantly upon saving the file, and won't require a restart, though feel free to do one!
### Notes
- Google OAuth will be restricted until you have Google verify your instance of Newsroom complies with their terms. If you created it on a Google Workspace account, you may be able to set the mode to Internal and allow your entire Workspace domain to use it. Otherwise, you will need to either add people as test users manually, or get it reviewed by Google (note you must add a privacy policy using `config/config.yml` for this).