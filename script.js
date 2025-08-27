// Simple JavaScript for interactive elements
document.addEventListener('DOMContentLoaded', function() {
    // Add animation to category cards on hover
    const cards = document.querySelectorAll('.category-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.boxShadow = '0 15px 30px rgba(0, 0, 0, 0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.1)';
        });
    });

    // Search functionality
    const searchButton = document.querySelector('.search-bar button');
    searchButton.addEventListener('click', function() {
        const searchInput = document.querySelector('.search-bar input');
        alert(`Searching for: ${searchInput.value}`);
        searchInput.value = '';
    });

    // Auth buttons functionality
    const authButtons = document.querySelectorAll('.auth-buttons .btn');
    authButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (this.classList.contains('btn-primary')) {
                alert('Sign Up button clicked! Redirecting to registration page.');
            } else {
                alert('Login button clicked! Redirecting to login page.');
            }
        });
    });
});
