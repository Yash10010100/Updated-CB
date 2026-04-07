// const event = {
//   "_id": {
//     "$oid": "687792fdd14628b597c80596"
//   },
//   "name": "Synapse: DA-IICT",
//   "description": "‘Synapse’ is the annual cultural event of Dhirubhai Ambani Institute of Information and Communication Technology. It provides a stage to its attendees to express their talents through art, music, dance.",
//   "organizer": "DA-IICT",
//   "owner": {
//     "$oid": "68779131d14628b597c8058c"
//   },
//   "domain": "cultural event",
//   "location": "DA-IICT campus",
//   "city": "Gandhinagar",
//   "date": 2760824800000,
//   "duration": 4,
//   "registrationfees": 2000,
//   "lastregistrationdate": 2760095800000,
//   "isteamevent": true,
//   "minteamsize": 1,
//   "maxteamsize": 5,
//   "themeimage": {
//     "url": "http://res.cloudinary.com/yash-cloud1/image/upload/v1752666882/pz39agfe4uldxj0escfr.webp",
//     "pid": "pz39agfe4uldxj0escfr"
//   },
//   "createdAt": {
//     "$date": "2025-07-16T11:54:37.908Z"
//   },
//   "updatedAt": {
//     "$date": "2025-09-20T16:45:25.988Z"
//   },
//   "__v": 0,
//   "registrationform": {
//     "_id": {
//       "$oid": "6878eaa344e07a0ff459bc71"
//     },
//     "name": "Synapse: DA-IICT's registration form",
//     "createdAt": {
//       "$date": "2025-07-17T12:20:51.059Z"
//     },
//     "updatedAt": {
//       "$date": "2025-07-17T12:20:51.059Z"
//     },
//     "__v": 0,
//     "fields": [
//       {
//         "_id": {
//           "$oid": "687b86f815b719f2cc79315c"
//         },
//         "name": "Name",
//         "tooltip": "Full name",
//         "required": true,
//         "datatype": "String",
//         "ifenumoptions": [],
//         "form": {
//           "$oid": "6878eaa344e07a0ff459bc71"
//         },
//         "createdAt": {
//           "$date": "2025-07-19T11:52:24.931Z"
//         },
//         "updatedAt": {
//           "$date": "2025-07-19T11:52:24.931Z"
//         },
//         "__v": 0
//       },
//       {
//         "_id": {
//           "$oid": "687b871015b719f2cc793161"
//         },
//         "name": "Email",
//         "tooltip": "Email address",
//         "required": true,
//         "datatype": "Email",
//         "ifenumoptions": [],
//         "form": {
//           "$oid": "6878eaa344e07a0ff459bc71"
//         },
//         "createdAt": {
//           "$date": "2025-07-19T11:52:48.149Z"
//         },
//         "updatedAt": {
//           "$date": "2025-07-19T11:52:48.149Z"
//         },
//         "__v": 0
//       },
//       {
//         "_id": {
//           "$oid": "69a05696d1a8ca20fc60a485"
//         },
//         "name": "college",
//         "tooltip": "college name",
//         "required": true,
//         "datatype": "String",
//         "ifenumoptions": [],
//         "form": {
//           "$oid": "6878eaa344e07a0ff459bc71"
//         },
//         "createdAt": {
//           "$date": "2026-02-26T14:20:06.356Z"
//         },
//         "updatedAt": {
//           "$date": "2026-02-26T14:20:06.356Z"
//         },
//         "__v": 0
//       },
//       {
//         "_id": {
//           "$oid": "69a0573ad1a8ca20fc60a48a"
//         },
//         "name": "college id card",
//         "tooltip": "college id card image",
//         "required": false,
//         "datatype": "File",
//         "ifenumoptions": [],
//         "form": {
//           "$oid": "6878eaa344e07a0ff459bc71"
//         },
//         "createdAt": {
//           "$date": "2026-02-26T14:22:50.128Z"
//         },
//         "updatedAt": {
//           "$date": "2026-02-26T14:22:50.128Z"
//         },
//         "__v": 0
//       }
//     ]
//   }
// }

// const fields = event.registrationform.fields

// const fileFields = fields.filter(f=>f.datatype==="File")

// console.log(fileFields);