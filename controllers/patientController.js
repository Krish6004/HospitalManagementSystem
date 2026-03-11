const Patient = require('../models/patient');

// @desc    Register a new patient
// @route   POST /api/patients
// @access  Public
const registerPatient = async (req, res, next) => {
    try {
        const patient = await Patient.create(req.body);
        res.status(201).json({
            success: true,
            data: patient
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all patient records
// @route   GET /api/patients
// @access  Public
const getAllPatients = async (req, res, next) => {
    try {
        const patients = await Patient.find();
        res.status(200).json({
            success: true,
            count: patients.length,
            data: patients
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get patient by ID
// @route   GET /api/patients/:id
// @access  Public
const getPatientById = async (req, res, next) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) {
            return res.status(404).json({
                success: false,
                error: 'Patient not found'
            });
        }
        res.status(200).json({
            success: true,
            data: patient
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update patient details
// @route   PUT /api/patients/:id
// @access  Public
const updatePatient = async (req, res, next) => {
    try {
        const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
            returnDocument: 'after',
            runValidators: true
        });
        if (!patient) {
            return res.status(404).json({
                success: false,
                error: 'Patient not found'
            });
        }
        res.status(200).json({
            success: true,
            data: patient
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete patient record
// @route   DELETE /api/patients/:id
// @access  Public
const deletePatient = async (req, res, next) => {
    try {
        const patient = await Patient.findByIdAndDelete(req.params.id);
        if (!patient) {
            return res.status(404).json({
                success: false,
                error: 'Patient not found'
            });
        }
        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Search patients by name or disease
// @route   GET /api/patients/search
// @access  Public
const searchPatients = async (req, res, next) => {
    try {
        const { name, disease } = req.query;
        let query = {};

        if (name) {
            query.fullName = { $regex: name, $options: 'i' };
        }
        if (disease) {
            query.disease = { $regex: disease, $options: 'i' };
        }

        // If no query params, return all (handled by empty query object)
        const patients = await Patient.find(query);
        res.status(200).json({
            success: true,
            count: patients.length,
            data: patients
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    registerPatient,
    getAllPatients,
    getPatientById,
    updatePatient,
    deletePatient,
    searchPatients
};
