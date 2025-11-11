const { google } = require("googleapis");
const { OAuth2 } = google.auth;

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_SECRET_ID;

async function meet(options) {
  let oAuth2Client = new OAuth2(clientId, clientSecret);

  oAuth2Client.setCredentials({
    refresh_token: options.refreshToken,
  });

  let calendar = google.calendar({ version: "v3", auth: oAuth2Client });

  const event = {
    summary: options.summary,
    description: options.description,
    colorId: 1,
    conferenceData: {
      createRequest: {
        requestId: "zzz",
        conferenceSolutionKey: {
          type: "hangoutsMeet",
        },
      },
    },
    start: {
      dateTime: options.startDate,
      timeZone: options.timeZone,
    },
    end: {
      dateTime: options.endDate,
      timeZone: options.timeZone,
    },
  };

  let link = await calendar.events.update({
    calendarId: "primary",
    conferenceDataVersion: "1",
    resource: event,
    eventId: options.eventId,
  });

  return link.data.hangoutLink;
}

module.exports.meet = meet;

