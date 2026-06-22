
const admin =
require("firebase-admin");

/* =========================
   SERVICE ACCOUNT
========================= */

const serviceAccount =
require(
  "./serviceAccountKey.json"
);

/* =========================
   INITIALIZE
========================= */

admin.initializeApp({

  credential:
    admin.credential.cert(
      serviceAccount
    ),

});

/* =========================
   FIRESTORE
========================= */

const db =
admin.firestore();

/* =========================
   EXPORTS
========================= */

module.exports = {

  admin,

  db,

};
