document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('addCourseForm');
    if(!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // 1. Get field values
        const newCourse = {
            id: 'course_' + Date.now(),
            title: document.getElementById('courseTitle').value,
            description: document.getElementById('courseDesc').value,
            category: document.getElementById('courseCategory').value,
            price: document.getElementById('coursePrice').value,
            instructor: document.getElementById('courseInstructor').value,
            theme: document.getElementById('courseTheme').value,
            rating: '0',
            reviewsCnt: '0',
            enrolled: 0,
            status: 'Published'
        };

        // 2. Fetch existing courses from LocalStorage
        let courses = JSON.parse(localStorage.getItem('skilltrix_courses')) || [];
        
        // 3. Add new course
        courses.push(newCourse);
        
        // 4. Save to LocalStorage
        localStorage.setItem('skilltrix_courses', JSON.stringify(courses));

        // 5. Show Success Toast
        const toast = document.getElementById('toast');
        toast.classList.add('show');
        
        // Reset form
        form.reset();

        // 6. Redirect to Manage Courses after 2 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            window.location.href = 'manage-courses.html';
        }, 2000);
    });
});
