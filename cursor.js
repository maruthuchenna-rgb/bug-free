/* Unique Premium Custom Cursor Logic */
(function() {
  // Only initialize on devices with mouse/pointer capabilities
  if (window.matchMedia('(pointer: fine)').matches) {
    // Create cursor elements dynamically
    const dot = document.createElement('div');
    dot.className = 'custom-cursor-dot';
    
    const outline = document.createElement('div');
    outline.className = 'custom-cursor-outline';
    
    document.body.appendChild(dot);
    document.body.appendChild(outline);

    let mouseX = -100, mouseY = -100; // start off-screen
    let outlineX = -100, outlineY = -100;

    // Follow mouse instantly for the inner dot
    window.addEventListener('mousemove', function(e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
    });

    // Animate outline with smooth trailing (interpolation)
    function updateCursor() {
      const delay = 6; // lower value = faster tracking, higher = slower tracking (more inertia)
      
      outlineX += (mouseX - outlineX) / delay;
      outlineY += (mouseY - outlineY) / delay;
      
      outline.style.transform = `translate3d(${outlineX}px, ${outlineY}px, 0) translate(-50%, -50%)`;
      
      requestAnimationFrame(updateCursor);
    }
    requestAnimationFrame(updateCursor);

    // Dynamic selectors to trigger hover animations
    const hoverSelectors = [
      'a',
      'button',
      'input',
      'select',
      'textarea',
      '[role="button"]',
      '.price-card',
      '.team-card',
      '.cat-tab',
      '.role-card',
      '.nav-logo',
      '.btn-login',
      '.btn-signup',
      '.hamburger',
      '.nav-hamburger',
      '.footer-social-btn',
      '.social-link',
      '.btn-primary',
      '.btn-outline',
      '.drawer-login',
      '.drawer-signup'
    ].join(',');

    // Add event delegation for hover tracking
    document.addEventListener('mouseover', function(e) {
      if (e.target.closest(hoverSelectors)) {
        document.body.classList.add('custom-cursor-hover');
      }
    });

    document.addEventListener('mouseout', function(e) {
      if (!e.target.closest(hoverSelectors)) {
        document.body.classList.remove('custom-cursor-hover');
      }
    });

    // Mousedown (click) animation
    document.addEventListener('mousedown', function() {
      document.body.classList.add('custom-cursor-active');
    });

    document.addEventListener('mouseup', function() {
      document.body.classList.remove('custom-cursor-active');
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', function() {
      dot.style.opacity = '0';
      outline.style.opacity = '0';
    });

    document.addEventListener('mouseenter', function() {
      dot.style.opacity = '1';
      outline.style.opacity = '1';
    });
  }
})();

/* Dynamic User Session Name Injection */
(function() {
  function parseUser(email) {
    if (!email) return null;
    
    // First, check if there is a saved profile for this email
    const profileKey = 'user_profile_' + email.toLowerCase();
    try {
      const stored = localStorage.getItem(profileKey);
      if (stored) {
        const profile = JSON.parse(stored);
        if (profile && profile.fullName && profile.firstName) {
          const initials = (profile.firstName.charAt(0) + (profile.lastName ? profile.lastName.charAt(0) : '')).toUpperCase();
          return {
            fullName: profile.fullName,
            firstName: profile.firstName,
            initials: initials || profile.firstName.substring(0, 2).toUpperCase()
          };
        }
      }
    } catch (e) {
      console.error('Error reading user profile:', e);
    }
    
    // Fallback parsing from email
    const namePart = email.split('@')[0];
    const parts = namePart.split(/[\._\- ]+/).filter(Boolean);
    if (parts.length === 0) {
      return { 
        fullName: email, 
        firstName: email, 
        initials: email.substring(0, 2).toUpperCase() 
      };
    }
    
    const firstName = parts[0].charAt(0).toUpperCase() + parts[0].slice(1).toLowerCase();
    let fullName = firstName;
    let initials = parts[0].charAt(0).toUpperCase();
    
    if (parts.length > 1) {
      const lastName = parts[parts.length - 1].charAt(0).toUpperCase() + parts[parts.length - 1].slice(1).toLowerCase();
      fullName = firstName + ' ' + lastName;
      initials += parts[parts.length - 1].charAt(0).toUpperCase();
    } else {
      initials = namePart.substring(0, Math.min(2, namePart.length)).toUpperCase();
    }
    
    return { fullName, firstName, initials };
  }

  function replaceTextInNode(node, searchWord, replaceWord) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.nodeValue.includes(searchWord)) {
        node.nodeValue = node.nodeValue.replaceAll(searchWord, replaceWord);
      }
    } else {
      // Avoid script and style tags
      if (node.nodeName !== 'SCRIPT' && node.nodeName !== 'STYLE') {
        for (let i = 0; i < node.childNodes.length; i++) {
          replaceTextInNode(node.childNodes[i], searchWord, replaceWord);
        }
      }
    }
  }

  function injectLoggedInUser() {
    const email = localStorage.getItem('currentUserEmail');
    if (!email) return;

    const user = parseUser(email);
    if (!user) return;

    // 1. Update sidebar user name
    const sidebarName = document.querySelector('.sidebar-user .user-info p');
    if (sidebarName) sidebarName.textContent = user.fullName;

    // 2. Update sidebar user avatar initials
    const sidebarAvatar = document.querySelector('.sidebar-user .user-avatar');
    if (sidebarAvatar) sidebarAvatar.textContent = user.initials;

    // 3. Update topbar user initials
    const topbarAvatars = document.querySelectorAll('.topbar-actions .user-avatar, .topbar-actions .ua-gold');
    topbarAvatars.forEach(avatar => {
      avatar.textContent = user.initials;
    });

    // 4. Update greeting banner
    const greetingEl = document.querySelector('.greeting-text h2, .greeting-banner h2');
    if (greetingEl) {
      const text = greetingEl.textContent;
      if (text.includes('Aisha')) {
        greetingEl.textContent = text.replace('Aisha', user.firstName);
      } else if (text.includes('Rajan')) {
        greetingEl.textContent = text.replace('Rajan', user.firstName);
      }
    }

    // 5. Replace occurrences in text nodes
    // If consultant page, replace Aisha Kapoor/Aisha with logged-in user
    const path = window.location.pathname.toLowerCase();
    if (path.includes('consultant')) {
      replaceTextInNode(document.body, 'Aisha Kapoor', user.fullName);
      replaceTextInNode(document.body, 'Aisha', user.firstName);
    }
    // If manager page, replace Rajan Venkat/Rajan with logged-in user
    if (path.includes('manager')) {
      replaceTextInNode(document.body, 'Rajan Venkat', user.fullName);
      replaceTextInNode(document.body, 'Rajan', user.firstName);
    }
  }

  // Run immediately and also on DOMContentLoaded just in case
  if (document.body) {
    injectLoggedInUser();
  }
  document.addEventListener('DOMContentLoaded', injectLoggedInUser);

  // Global click listener to detect and handle logout
  document.addEventListener('click', function(e) {
    const link = e.target.closest('a, button');
    if (link) {
      const text = link.textContent || '';
      const href = link.getAttribute('href') || '';
      const onclickText = link.getAttribute('onclick') || '';
      
      if (
        text.includes('Logout') || 
        text.includes('🚪') || 
        text.includes('↩') || 
        link.classList.contains('logout-btn') ||
        (href.includes('index.html') && (text.includes('Logout') || text.trim() === '↩')) ||
        (href.includes('login.html') && (text.includes('Logout') || text.trim() === '↩')) ||
        onclickText.includes('index.html') ||
        onclickText.includes('login.html')
      ) {
        localStorage.removeItem('currentUserEmail');
      }
    }
  });

  // Prevent background scrolling when mobile sidebar/hamburger menu is opened on dashboards
  document.addEventListener('click', function(e) {
    const menuToggle = e.target.closest('#menuToggle');
    if (menuToggle) {
      const sidebar = document.querySelector('.sidebar');
      if (sidebar) {
        setTimeout(function() {
          if (sidebar.classList.contains('open')) {
            document.body.style.overflow = 'hidden';
          } else {
            document.body.style.overflow = '';
          }
        }, 0);
      }
    }

    const overlay = e.target.closest('#sidebarOverlay');
    if (overlay) {
      document.body.style.overflow = '';
    }
  });

  // Handle preloader screen removal (Minimum duration 3-5 seconds)
  const preloader = document.getElementById('preloader');
  if (preloader) {
    const startTime = Date.now();
    const minDuration = 3000; // Keep visible for at least 4 seconds
    
    const fadeOutPreloader = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, minDuration - elapsed);
      
      setTimeout(() => {
        preloader.classList.add('fade-out');
        setTimeout(() => preloader.remove(), 800);
      }, remaining);
    };

    if (document.readyState === 'complete') {
      fadeOutPreloader();
    } else {
      window.addEventListener('load', fadeOutPreloader);
      setTimeout(fadeOutPreloader, 5000); // 5-second maximum fallback
    }
  }
})();

