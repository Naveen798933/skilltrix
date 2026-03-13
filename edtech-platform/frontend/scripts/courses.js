/* Initialize default courses in local storage if empty */
function initDefaultCourses() {
    if (!localStorage.getItem('skilltrix_courses')) {
        const defaultCourses = [
            {
                id: 'course_1',
                title: 'Full-Stack React & Node Bootcamp',
                description: 'Master the MERN stack by building 5 production-ready applications with modern best practices.',
                category: 'Web Dev',
                price: '1999',
                instructor: 'Instructor 1',
                theme: 'bg-indigo',
                rating: '5.0',
                reviewsCnt: '120',
                enrolled: 450,
                status: 'Published'
            },
            {
                id: 'course_2',
                title: 'Python for Data Science & AI',
                description: 'Learn Pandas, NumPy, Scikit-Learn and build real AI models from scratch.',
                category: 'Data Science',
                price: '2499',
                instructor: 'Instructor 2',
                theme: 'bg-emerald',
                rating: '4.8',
                reviewsCnt: '85',
                enrolled: 310,
                status: 'Published'
            },
            {
                id: 'course_3',
                title: 'UI/UX Design Masterclass',
                description: 'Learn Figma, Web design, Framer, and modern aesthetics to build premium interfaces.',
                category: 'Design',
                price: '1499',
                instructor: 'Instructor 3',
                theme: 'bg-rose',
                rating: '4.9',
                reviewsCnt: '210',
                enrolled: 520,
                status: 'Published'
            }
        ];
        localStorage.setItem('skilltrix_courses', JSON.stringify(defaultCourses));
    }
}

// Function to render courses into a grid (used in User Dashboard/Home)
function renderUserCoursesGrid(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const courses = JSON.parse(localStorage.getItem('skilltrix_courses')) || [];
    container.innerHTML = '';
    
    courses.forEach(course => {
        // Tag class colors
        let tagClass = 'tag-web';
        if(course.category === 'Data Science') tagClass = 'tag-python';
        if(course.category === 'Design') tagClass = 'tag-design';
        
        // Price color
        let priceClass = 'price-blue';
        if(course.theme === 'bg-emerald') priceClass = 'price-green';
        if(course.theme === 'bg-rose') priceClass = 'price-red';

        const card = document.createElement('div');
        card.className = 'course-card';
        card.innerHTML = `
            <div class="course-img ${course.theme}">
                <span class="course-tag ${tagClass}">${course.category}</span>
            </div>
            <div class="course-info">
                <div class="rating">
                    <span class="stars">★★★★★</span>
                    <span class="reviews">(${course.reviewsCnt} reviews)</span>
                </div>
                <h3>${course.title}</h3>
                <p>${course.description}</p>
                <div class="course-footer">
                    <div class="instructor">
                        <div class="avatar" style="background:#4F46E5">${course.instructor.charAt(0)}</div>
                        <span>${course.instructor}</span>
                    </div>
                    <div class="price ${priceClass}">₹${course.price}</div>
                </div>
                <button onclick="enrollCourse('${course.id}')" style="width: 100%; margin-top: 1rem; padding: 0.75rem; background-color: var(--primary-color); color: white; border: none; border-radius: 0.5rem; font-weight: 600; cursor: pointer; transition: opacity 0.2s;">Enroll Now</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Global Enroll logic
window.enrollCourse = function(courseId) {
    localStorage.setItem('checkout_course_id', courseId);
    window.location.href = 'checkout.html';
}

// Function to render courses in Admin Table
function renderAdminCoursesTable(tbodyId) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;
    
    const courses = JSON.parse(localStorage.getItem('skilltrix_courses')) || [];
    tbody.innerHTML = '';
    
    courses.forEach(course => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: 600;">${course.title}</td>
            <td>${course.category}</td>
            <td>₹${course.price}</td>
            <td>${course.enrolled}</td>
            <td><span style="color: #10B981; font-weight: 600;">${course.status}</span></td>
            <td class="action-btns">
                <button class="btn-edit" onclick="alert('Edit course: ${course.id}')">Edit</button>
                <button class="btn-delete" onclick="deleteCourse('${course.id}')">Del</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Delete logic
window.deleteCourse = function(courseId) {
    if(confirm('Are you sure you want to delete this course?')) {
        let courses = JSON.parse(localStorage.getItem('skilltrix_courses')) || [];
        courses = courses.filter(c => c.id !== courseId);
        localStorage.setItem('skilltrix_courses', JSON.stringify(courses));
        renderAdminCoursesTable('admin-courses-tbody'); // if on manage-courses page
    }
}

// Auto-init on page load
initDefaultCourses();
