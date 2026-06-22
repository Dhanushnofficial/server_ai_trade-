const {

  Server,

} = require(
  "socket.io"
);

let io;

/* =========================
   INIT SOCKET
========================= */

function initSocket(
  server
) {

  io = new Server(
    server,
    {

      cors: {

        origin: "*",

      },

    }
  );

  io.on(

    "connection",

    (socket) => {

      console.log(
        "Client Connected"
      );

      socket.on(

        "disconnect",

        () => {

          console.log(
            "Client Disconnected"
          );

        }

      );

    }

  );

}

/* =========================
   SEND LIVE SIGNALS
========================= */

function sendSignals(
  signals
) {

  if (io) {

    io.emit(

      "liveSignals",

      signals

    );

  }

}

/* =========================
   SEND ANALYTICS
========================= */

function sendAnalytics(
  analytics
) {

  if (io) {

    io.emit(

      "analytics",

      analytics

    );

  }

}

module.exports = {

  initSocket,

  sendSignals,

  sendAnalytics,

};