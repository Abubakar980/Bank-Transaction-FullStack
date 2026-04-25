const mongoose = require ("mongoose")

function connectToDB(){
    mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log('server is connected to DB');
    })
    .catch(err=>{
        console.log("Error connecting to DB", err.message);
        process.exit(1)
    })
}

module.exports = connectToDB


// const mongoose = require ("mongoose")

// function connectToDB(){
//     mongoose.connect(process.env.MONGO_URI, {
//         serverSelectionTimeoutMS: 5000,
//         socketTimeoutMS: 45000,
//     })
//     .then(()=>{
//         console.log('server is connected to DB');
//     })
//     .catch(err=>{
//         console.log("Error connecting to DB", err.message);
//         console.log("Retrying in 5 seconds...");
//         setTimeout(connectToDB, 5000);
//     })
// }

// module.exports = connectToDB