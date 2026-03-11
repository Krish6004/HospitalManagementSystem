const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Please add a full name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    phoneNumber: {
        type: String,
        required: [true, 'Please add a phone number']
    },
    age: {
        type: Number,
        required: [true, 'Please add an age'],
        min: [0, 'Age must be a positive number']
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other']
    },
    disease: {
        type: String,
        required: [true, 'Please add a disease/diagnosis']
    },
    doctorAssigned: {
        type: String,
        required: [true, 'Please add an assigned doctor']
    },
    admissionDate: {
        type: Date,
        default: Date.now
    },
    roomNumber: {
        type: String
    },
    patientType: {
        type: String,
        enum: ['Inpatient', 'Outpatient'],
        required: [true, 'Please specify patient type']
    },
    status: {
        type: String,
        enum: ['Admitted', 'Discharged'],
        default: 'Admitted'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Patient', patientSchema);
