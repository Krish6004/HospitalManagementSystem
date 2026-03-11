document.addEventListener('DOMContentLoaded', () => {
    const API_URL = '/api/patients';

    // DOM Elements
    const patientForm = document.getElementById('patientForm');
    const patientTableBody = document.getElementById('patientTableBody');
    const searchInput = document.getElementById('searchName');
    const searchDiseaseInput = document.getElementById('searchDisease');
    const notification = document.getElementById('notification');
    const statsBadge = document.getElementById('stats');

    let editingId = null;

    // Helper: Show Notification
    const showNotification = (message, type) => {
        notification.textContent = message;
        notification.style.backgroundColor = type === 'success' ? 'var(--accent-teal)' : 'var(--accent-rose)';
        notification.style.display = 'block';
        notification.style.animation = 'fadeIn 0.3s ease-out';
        setTimeout(() => { notification.style.display = 'none'; }, 4000);
    };

    // Helper: Update Connection Stats
    const updateStats = (text, type) => {
        if (!statsBadge) return;
        statsBadge.textContent = text;
        statsBadge.className = `badge badge-${type === 'success' ? 'admitted' : 'discharged'}`;
    };

    // Fetch and display patients
    const fetchPatients = async () => {
        try {
            const name = searchInput ? searchInput.value : '';
            const disease = searchDiseaseInput ? searchDiseaseInput.value : '';
            const res = await fetch(`${API_URL}/search?name=${encodeURIComponent(name)}&disease=${encodeURIComponent(disease)}`);
            
            if (!res.ok) throw new Error(`Server responded with status ${res.status}`);
            
            const data = await res.json();
            if (data.success) {
                renderPatients(data.data);
                updateStats('Connected', 'success');
            } else {
                throw new Error(data.error || 'Unknown error fetching data');
            }
        } catch (err) {
            console.error('Fetch Error:', err);
            showNotification(`Data error: ${err.message}`, 'error');
            updateStats('Disconnected', 'error');
        }
    };

    // Render patients in table
    const renderPatients = (patients) => {
        patientTableBody.innerHTML = '';
        if (patients.length === 0) {
            patientTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">No records found matching your search.</td></tr>';
            return;
        }
        patients.forEach(patient => {
            const row = document.createElement('tr');
            row.className = 'patient-row';
            row.innerHTML = `
                <td>
                    <div style="font-weight: 600;">${patient.fullName}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">${patient.age} yrs • ${patient.gender}</div>
                </td>
                <td>${patient.disease}</td>
                <td>${patient.doctorAssigned}</td>
                <td>${patient.patientType}</td>
                <td><span class="badge badge-${patient.status.toLowerCase()}">${patient.status}</span></td>
                <td class="action-btns">
                    <button class="btn-icon edit-btn" data-id="${patient._id}"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon delete-btn" data-id="${patient._id}"><i class="fas fa-trash-alt btn-delete"></i></button>
                </td>
            `;
            patientTableBody.appendChild(row);
        });

        // Add event listeners to buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => editPatient(btn.getAttribute('data-id')));
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => deletePatient(btn.getAttribute('data-id')));
        });
    };

    // Handle Form Submission
    patientForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const patientData = {
            fullName: document.getElementById('fullName').value,
            age: document.getElementById('age').value,
            gender: document.getElementById('gender').value,
            email: document.getElementById('email').value,
            phoneNumber: document.getElementById('phoneNumber').value,
            disease: document.getElementById('disease').value,
            doctorAssigned: document.getElementById('doctorAssigned').value,
            patientType: document.getElementById('patientType').value,
            roomNumber: document.getElementById('roomNumber').value,
            status: document.getElementById('status').value
        };

        const submitBtn = patientForm.querySelector('button');
        const originalBtnContent = submitBtn.innerHTML;

        try {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

            let res;
            const url = editingId ? `${API_URL}/${editingId}` : API_URL;
            const method = editingId ? 'PUT' : 'POST';

            res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patientData)
            });

            const data = await res.json();

            if (data.success) {
                showNotification(editingId ? 'Update successful!' : 'Registration successful!', 'success');
                resetForm();
                await fetchPatients();
            } else {
                showNotification(data.error || 'Submission failed. Please check inputs.', 'error');
            }
        } catch (err) {
            console.error('Submission Error:', err);
            showNotification('Network error: Could not reach server. Is it running?', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnContent;
        }
    });

    // Reset Form
    const resetForm = () => {
        editingId = null;
        patientForm.reset();
        document.querySelector('#patientForm h2').textContent = 'Register New Patient';
        document.querySelector('#patientForm button').innerHTML = '<i class="fas fa-user-plus"></i> Register Patient';
    };

    // Edit Patient
    const editPatient = async (id) => {
        try {
            const res = await fetch(`${API_URL}/${id}`);
            const data = await res.json();
            if (data.success) {
                const p = data.data;
                editingId = p._id;
                document.getElementById('fullName').value = p.fullName;
                document.getElementById('age').value = p.age;
                document.getElementById('gender').value = p.gender;
                document.getElementById('email').value = p.email;
                document.getElementById('phoneNumber').value = p.phoneNumber;
                document.getElementById('disease').value = p.disease;
                document.getElementById('doctorAssigned').value = p.doctorAssigned;
                document.getElementById('patientType').value = p.patientType || 'Inpatient';
                document.getElementById('roomNumber').value = p.roomNumber || '';
                document.getElementById('status').value = p.status || 'Admitted';

                document.querySelector('#patientForm h2').textContent = 'Update Patient Detail';
                document.querySelector('#patientForm button').innerHTML = '<i class="fas fa-save"></i> Save Changes';
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        } catch (err) {
            showNotification('Could not load patient record.', 'error');
        }
    };

    // Delete Patient
    const deletePatient = async (id) => {
        if (confirm('Permanently delete this record?')) {
            try {
                const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
                const data = await res.json();
                if (data.success) {
                    showNotification('Record deleted.', 'success');
                    await fetchPatients();
                }
            } catch (err) {
                showNotification('Could not delete record.', 'error');
            }
        }
    };

    // Search Logic
    const handleSearch = () => {
        // debounce can be added here if needed, but for now just call fetch
        fetchPatients();
    };

    if (searchInput) searchInput.addEventListener('input', handleSearch);
    if (searchDiseaseInput) searchDiseaseInput.addEventListener('input', handleSearch);

    // Initial load
    fetchPatients();
});
