# HTTPS Setup Guide for Photobooth Backend (Node.js 22 + OpenSSL 3)

This guide explains how to correctly generate and configure self-signed
SSL certificates for the Photobooth Backend running on **Node.js v22**,
which uses **OpenSSL 3**.\
Older RSA keys (PKCS#1) are not supported in Node 22, so the key must be
converted to **PKCS#8**.

All SSL certificates are stored inside:

    src/ssl_certs/

------------------------------------------------------------------------

##  Folder Structure

    photobooth-backend/
    └── src/
        ├── ssl_certs/
        │   ├── selfsigned_pkcs8.key
        │   ├── selfsigned.crt
        └── app.js

------------------------------------------------------------------------

##  Step 1 --- Generate a New Self-Signed Certificate

Run this one-line OpenSSL command:

``` sh
openssl req -new -x509 -days 365 -nodes -newkey rsa:2048 -keyout selfsigned.key -out selfsigned.crt
```

Fill the prompts like this:

    Country Name (2 letter code): PH
    State or Province Name: Negros Oriental
    Locality Name (eg, city): Dumaguete
    Organization Name (eg, company): LocalDev
    Organizational Unit Name (eg, section): Dev
    Common Name (e.g. server FQDN or YOUR name): localhost
    Email Address: (leave empty)

This produces:

    selfsigned.key   ← PKCS#1 key (not compatible with Node 22)
    selfsigned.crt   ← certificate

------------------------------------------------------------------------

##  Step 2 --- Convert the Key to PKCS#8 (Required for Node 22)

``` sh
openssl pkcs8 -topk8 -nocrypt -in selfsigned.key -out selfsigned_pkcs8.key
```

If asked for a passphrase:\
Press **Enter**, then **Enter** again.

This creates:

    selfsigned_pkcs8.key   ← use this one
    selfsigned.crt         ← use this one

Move both files into:

    src/ssl_certs/

------------------------------------------------------------------------

##  Step 3 --- Configure Node.js HTTPS Server

Example `app.js` configuration:

``` js
import https from "https";
import fs from "fs";
import path from "path";
import express from "express";

const app = express();

const sslPath = path.join(process.cwd(), "src", "ssl_certs");

const key = fs.readFileSync(path.join(sslPath, "selfsigned_pkcs8.key"));
const cert = fs.readFileSync(path.join(sslPath, "selfsigned.crt"));

https.createServer({ key, cert }, app).listen(8080, () => {
  console.log("HTTPS server running at https://localhost:8080");
});
```

------------------------------------------------------------------------

##  Step 4 --- Run the Backend

``` sh
npm start
```

You should see:

    HTTPS server running at https://localhost:8080

Your backend is now secured with HTTPS.
