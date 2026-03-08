// Dashboard Functions

async function showDashboard() {
    const user = getCurrentUser();
    
    if (!user) {
        logout();
        return;
    }
    
    // Hide login, show dashboard
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('navbar').style.display = 'block';
    document.getElementById('dashboardContainer').style.display = 'block';
    
    // Update navbar
    document.getElementById('userDisplay').textContent = `${user.full_name} (${user.role})`;
    
    // Load appropriate dashboard
    switch (user.role) {
        case 'student':
            await loadStudentDashboard();
            break;
        case 'faculty':
            await loadFacultyDashboard();
            break;
        case 'admin':
            await loadAdminDashboard();
            break;
    }
}

// Student Dashboard
async function loadStudentDashboard() {
    const container = document.getElementById('dashboardContent');
    
    container.innerHTML = `
        <div class="row mb-4">
            <div class="col">
                <h2><i class="fas fa-user-graduate"></i> Student Dashboard</h2>
            </div>
        </div>
        
        <div class="row">
            <div class="col-md-3">
                <div class="sidebar">
                    <ul class="nav flex-column">
                        <li class="nav-item">
                            <a class="nav-link active" href="#" onclick="showStudentSection('overview')">
                                <i class="fas fa-home"></i> Overview
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="showStudentSection('courses')">
                                <i class="fas fa-book"></i> My Courses
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="showStudentSection('assignments')">
                                <i class="fas fa-tasks"></i> Assignments
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="showStudentSection('attendance')">
                                <i class="fas fa-calendar-check"></i> Attendance
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="showStudentSection('grades')">
                                <i class="fas fa-chart-line"></i> Grades
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="showStudentSection('announcements')">
                                <i class="fas fa-bullhorn"></i> Announcements
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="showStudentSection('profile')">
                                <i class="fas fa-user"></i> Profile
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
            <div class="col-md-9">
                <div id="studentContent"></div>
            </div>
        </div>
    `;
    
    showStudentSection('overview');
}

async function showStudentSection(section) {
    // Update active link
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        link.classList.remove('active');
    });
    event?.target?.classList.add('active');
    
    const content = document.getElementById('studentContent');
    
    try {
        switch (section) {
            case 'overview':
                await showStudentOverview(content);
                break;
            case 'courses':
                await showStudentCourses(content);
                break;
            case 'assignments':
                await showStudentAssignments(content);
                break;
            case 'attendance':
                await showStudentAttendance(content);
                break;
            case 'grades':
                await showStudentGrades(content);
                break;
            case 'announcements':
                await showStudentAnnouncements(content);
                break;
            case 'profile':
                await showStudentProfile(content);
                break;
        }
    } catch (error) {
        content.innerHTML = `<div class="alert alert-danger">Error: ${error.message}</div>`;
    }
}

async function showStudentOverview(content) {
    const [courses, assignments, attendance] = await Promise.all([
        studentAPI.getCourses(),
        studentAPI.getAssignments(),
        studentAPI.getAttendance()
    ]);
    
    const pendingAssignments = assignments.assignments.filter(a => !a.submission);
    
    content.innerHTML = `
        <div class="row">
            <div class="col-md-4">
                <div class="stat-card stat-card-primary">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h3>${courses.courses.length}</h3>
                            <p>Enrolled Courses</p>
                        </div>
                        <i class="fas fa-book"></i>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="stat-card stat-card-warning">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h3>${pendingAssignments.length}</h3>
                            <p>Pending Assignments</p>
                        </div>
                        <i class="fas fa-tasks"></i>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="stat-card stat-card-success">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h3>${attendance.summary[0]?.percentage.toFixed(1) || 0}%</h3>
                            <p>Average Attendance</p>
                        </div>
                        <i class="fas fa-calendar-check"></i>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="row mt-4">
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">
                        <i class="fas fa-tasks"></i> Recent Assignments
                    </div>
                    <div class="card-body">
                        ${assignments.assignments.slice(0, 5).map(a => `
                            <div class="assignment-card ${a.submission ? 'submitted' : ''}">
                                <h6>${a.title}</h6>
                                <small class="text-muted">${a.course.course_name}</small>
                                <div class="mt-2">
                                    ${a.submission ? 
                                        '<span class="badge bg-success">Submitted</span>' : 
                                        '<span class="badge bg-warning">Pending</span>'}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">
                        <i class="fas fa-calendar-check"></i> Attendance Summary
                    </div>
                    <div class="card-body">
                        ${attendance.summary.map(a => `
                            <div class="attendance-card">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div>
                                        <h6>${a.course.course_name}</h6>
                                        <small>${a.attended}/${a.total_classes} classes</small>
                                    </div>
                                    <div class="attendance-percentage">${a.percentage.toFixed(1)}%</div>
                                </div>
                                <div class="progress mt-2">
                                    <div class="progress-bar ${a.percentage >= 75 ? 'bg-success' : 'bg-danger'}" 
                                         style="width: ${a.percentage}%"></div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
}

async function showStudentCourses(content) {
    const data = await studentAPI.getCourses();
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <i class="fas fa-book"></i> My Courses
            </div>
            <div class="card-body">
                <div class="row">
                    ${data.courses.map(enrollment => `
                        <div class="col-md-6 mb-3">
                            <div class="course-card card">
                                <div class="course-header">
                                    <h5>${enrollment.course.course_name}</h5>
                                    <p class="mb-0">${enrollment.course.course_code}</p>
                                </div>
                                <div class="course-body">
                                    <p><strong>Instructor:</strong> ${enrollment.course.instructor?.user?.full_name || 'N/A'}</p>
                                    <p><strong>Credits:</strong> ${enrollment.course.credits}</p>
                                    ${enrollment.grade ? 
                                        `<p><strong>Grade:</strong> <span class="badge bg-primary">${enrollment.grade}</span></p>` : 
                                        ''}
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

async function showStudentAssignments(content) {
    const data = await studentAPI.getAssignments();
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <i class="fas fa-tasks"></i> Assignments
            </div>
            <div class="card-body">
                ${data.assignments.map(assignment => `
                    <div class="assignment-card ${assignment.submission ? 'submitted' : ''}">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h5>${assignment.title}</h5>
                                <p class="text-muted mb-2">${assignment.course.course_name}</p>
                                <p>${assignment.description || 'No description'}</p>
                                <small><strong>Due:</strong> ${new Date(assignment.due_date).toLocaleDateString()}</small>
                                <br>
                                <small><strong>Max Marks:</strong> ${assignment.max_marks}</small>
                            </div>
                            <div>
                                ${assignment.submission ? 
                                    `<span class="badge bg-success">Submitted</span>
                                     ${assignment.submission.marks !== null ? 
                                        `<br><br><div class="badge bg-primary mt-2">Marks: ${assignment.submission.marks}/${assignment.max_marks}</div>` : 
                                        `<br><br><span class="badge bg-warning mt-2">Pending Evaluation</span>`}` :
                                    `<button class="btn btn-primary btn-sm" onclick="submitAssignment(${assignment.id})">
                                        <i class="fas fa-upload"></i> Submit
                                    </button>`}
                            </div>
                        </div>
                        ${assignment.submission?.feedback ? 
                            `<div class="mt-3 alert alert-info">
                                <strong>Feedback:</strong> ${assignment.submission.feedback}
                            </div>` : ''}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

async function submitAssignment(assignmentId) {
    const filePath = prompt('Enter file path or description of submission:');
    if (filePath) {
        try {
            await studentAPI.submitAssignment({ assignment_id: assignmentId, file_path: filePath });
            showToast('Assignment submitted successfully!', 'success');
            showStudentSection('assignments');
        } catch (error) {
            showToast(error.message, 'danger');
        }
    }
}

async function showStudentAttendance(content) {
    const data = await studentAPI.getAttendance();
    
    content.innerHTML = `
        <div class="card mb-4">
            <div class="card-header">
                <i class="fas fa-calendar-check"></i> Attendance Summary
            </div>
            <div class="card-body">
                ${data.summary.map(summary => `
                    <div class="attendance-card">
                        <h5>${summary.course.course_name}</h5>
                        <div class="row mt-3">
                            <div class="col-md-8">
                                <div class="progress" style="height: 30px;">
                                    <div class="progress-bar ${summary.percentage >= 75 ? 'bg-success' : 'bg-danger'}" 
                                         style="width: ${summary.percentage}%" 
                                         role="progressbar">
                                        ${summary.percentage.toFixed(1)}%
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-4 text-end">
                                <h5>${summary.attended}/${summary.total_classes}</h5>
                                <small class="text-muted">Classes Attended</small>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

async function showStudentGrades(content) {
    const data = await studentAPI.getGrades();
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <i class="fas fa-chart-line"></i> Grades
            </div>
            <div class="card-body">
                ${data.grades.map(grade => `
                    <div class="card mb-3">
                        <div class="card-header bg-light">
                            <h5>${grade.course.course_name}</h5>
                        </div>
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-8">
                                    <table class="table table-sm">
                                        <thead>
                                            <tr>
                                                <th>Assignment</th>
                                                <th>Marks Obtained</th>
                                                <th>Max Marks</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${grade.submissions.map(sub => `
                                                <tr>
                                                    <td>${sub.assignment.title}</td>
                                                    <td>${sub.marks !== null ? sub.marks : '-'}</td>
                                                    <td>${sub.assignment.max_marks}</td>
                                                </tr>
                                            `).join('')}
                                        </tbody>
                                    </table>
                                </div>
                                <div class="col-md-4 text-center">
                                    <div class="grade-display">
                                        ${grade.percentage.toFixed(1)}%
                                    </div>
                                    ${grade.final_grade ? 
                                        `<div class="badge bg-primary fs-4">${grade.final_grade}</div>` : 
                                        '<small class="text-muted">Grade not assigned</small>'}
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

async function showStudentAnnouncements(content) {
    const data = await studentAPI.getAnnouncements();
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <i class="fas fa-bullhorn"></i> Announcements
            </div>
            <div class="card-body">
                ${data.announcements.map(announcement => `
                    <div class="announcement-card">
                        <h5>${announcement.title}</h5>
                        <p>${announcement.content}</p>
                        <small class="text-muted">
                            <i class="fas fa-user"></i> ${announcement.author.full_name} | 
                            <i class="fas fa-clock"></i> ${new Date(announcement.created_at).toLocaleString()}
                        </small>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

async function showStudentProfile(content) {
    const data = await studentAPI.getProfile();
    const user = getCurrentUser();
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <i class="fas fa-user"></i> Profile
            </div>
            <div class="card-body">
                <div class="row">
                    <div class="col-md-8">
                        <table class="table">
                            <tr>
                                <th>Student ID:</th>
                                <td>${data.profile.student_id}</td>
                            </tr>
                            <tr>
                                <th>Full Name:</th>
                                <td>${data.profile.user.full_name}</td>
                            </tr>
                            <tr>
                                <th>Email:</th>
                                <td>${data.profile.user.email}</td>
                            </tr>
                            <tr>
                                <th>Phone:</th>
                                <td>${data.profile.user.phone || 'N/A'}</td>
                            </tr>
                            <tr>
                                <th>Department:</th>
                                <td>${data.profile.department || 'N/A'}</td>
                            </tr>
                            <tr>
                                <th>Year:</th>
                                <td>${data.profile.year || 'N/A'}</td>
                            </tr>
                            <tr>
                                <th>Semester:</th>
                                <td>${data.profile.semester || 'N/A'}</td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Faculty Dashboard (Simplified - Main features)
async function loadFacultyDashboard() {
    const container = document.getElementById('dashboardContent');
    container.innerHTML = `
        <h2><i class="fas fa-chalkboard-teacher"></i> Faculty Dashboard</h2>
        <div class="alert alert-info">
            <strong>Faculty Dashboard:</strong> Create courses, manage assignments, mark attendance, and view student progress.
        </div>
        <div id="facultyContent"></div>
    `;
    
    const data = await facultyAPI.getCourses();
    document.getElementById('facultyContent').innerHTML = `
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
                <span><i class="fas fa-book"></i> My Courses</span>
                <button class="btn btn-sm btn-light" onclick="showCreateCourseModal()">
                    <i class="fas fa-plus"></i> Create Course
                </button>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Course Code</th>
                                <th>Course Name</th>
                                <th>Credits</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.courses.map(course => `
                                <tr>
                                    <td>${course.course_code}</td>
                                    <td>${course.course_name}</td>
                                    <td>${course.credits}</td>
                                    <td>
                                        <button class="btn btn-sm btn-primary" onclick="manageCourse(${course.id})">
                                            Manage
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

// Admin Dashboard (Simplified - Main features)
async function loadAdminDashboard() {
    const container = document.getElementById('dashboardContent');
    container.innerHTML = '<h2><i class="fas fa-user-shield"></i> Admin Dashboard</h2><div id="adminContent"></div>';
    
    const data = await adminAPI.getAnalytics();
    document.getElementById('adminContent').innerHTML = `
        <div class="row">
            <div class="col-md-3">
                <div class="stat-card stat-card-primary">
                    <h3>${data.overview.total_students}</h3>
                    <p>Total Students</p>
                </div>
            </div>
            <div class="col-md-3">
                <div class="stat-card stat-card-success">
                    <h3>${data.overview.total_faculty}</h3>
                    <p>Total Faculty</p>
                </div>
            </div>
            <div class="col-md-3">
                <div class="stat-card stat-card-warning">
                    <h3>${data.overview.total_courses}</h3>
                    <p>Total Courses</p>
                </div>
            </div>
            <div class="col-md-3">
                <div class="stat-card stat-card-info">
                    <h3>${data.overview.total_assignments}</h3>
                    <p>Total Assignments</p>
                </div>
            </div>
        </div>
        
        <div class="row mt-4">
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">Department Distribution</div>
                    <div class="card-body">
                        <canvas id="deptChart"></canvas>
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">Course Enrollments</div>
                    <div class="card-body">
                        <canvas id="enrollmentChart"></canvas>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Create charts
    createDepartmentChart(data.department_distribution);
    createEnrollmentChart(data.course_enrollment);
}

function createDepartmentChart(data) {
    const ctx = document.getElementById('deptChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: data.map(d => d.department),
            datasets: [{
                data: data.map(d => d.count),
                backgroundColor: ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b']
            }]
        }
    });
}

function createEnrollmentChart(data) {
    const ctx = document.getElementById('enrollmentChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.course),
            datasets: [{
                label: 'Enrollments',
                data: data.map(d => d.enrollments),
                backgroundColor: '#667eea'
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}
