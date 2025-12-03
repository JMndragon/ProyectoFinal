// script.js - Modificaciones para usar localStorage (Sin PHP/BD)

document.addEventListener('DOMContentLoaded', (event) => {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    // Claves para localStorage
    const USER_DATA_KEY = 'manual_user_data'; 
    const SESSION_TOKEN_KEY = 'user_session_token';
    const WELCOME_NOTIFY_KEY = 'welcome_notification_sent';
    
    // Función simple de hash (NO USAR EN PRODUCCIÓN)
    const simpleHash = (str) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return hash;
    };

    // Cargar la lista de usuarios desde localStorage
    const loadUsers = () => {
        const data = localStorage.getItem(USER_DATA_KEY);
        // Si no hay datos, devuelve un array vacío
        return data ? JSON.parse(data) : []; 
    };

    // Guardar la lista de usuarios en localStorage
    const saveUsers = (users) => {
        localStorage.setItem(USER_DATA_KEY, JSON.stringify(users));
    };

    // ===========================================
    // LÓGICA PRINCIPAL: LOGIN Y REGISTRO
    // ===========================================
    
    if (loginForm) {
        
        // --- 1. Lógica de INICIO DE SESIÓN (LOGIN) ---
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault(); 
            const user = document.getElementById('username').value.trim();
            const pass = document.getElementById('password').value.trim();
            const errorMessage = document.getElementById('error-message');
            errorMessage.textContent = 'Verificando credenciales...';

            const users = loadUsers();
            const userHashedPass = simpleHash(pass); // Hash de la contraseña ingresada
            
            // Buscar usuario
            const foundUser = users.find(u => u.username === user);

            if (foundUser && foundUser.passwordHash === userHashedPass) {
                // Inicio de sesión exitoso
                localStorage.setItem(SESSION_TOKEN_KEY, user); // Usar el nombre de usuario como token simple
                localStorage.setItem(WELCOME_NOTIFY_KEY, 'true'); 
                window.location.href = 'manual.html';
            } else {
                errorMessage.textContent = 'Usuario o contraseña incorrectos. Intente de nuevo.';
                document.getElementById('password').value = ''; 
            }
        });
        
        // --- 2. Lógica de REGISTRO (REGISTER) ---
        if (registerForm) {
            registerForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const user = document.getElementById('reg-username').value.trim();
                const pass = document.getElementById('reg-password').value.trim();
                const regMessage = document.getElementById('register-message');
                regMessage.textContent = 'Registrando usuario...';

                const users = loadUsers();
                
                // Verificar si el usuario ya existe
                const userExists = users.some(u => u.username === user);
                
                if (userExists) {
                    regMessage.style.color = '#FF5252';
                    regMessage.textContent = 'El nombre de usuario ya está en uso. Intente con otro.';
                    return;
                }
                
                // Crear nuevo usuario y hashear la contraseña
                const newUser = {
                    username: user,
                    passwordHash: simpleHash(pass) // Guardamos solo el hash
                };

                users.push(newUser);
                saveUsers(users); // Guardar la lista actualizada
                
                regMessage.style.color = '#4CAF50';
                regMessage.textContent = '¡Registro exitoso! Ya puedes iniciar sesión.';
                document.getElementById('reg-username').value = '';
                document.getElementById('reg-password').value = '';
            });
        }
    }

    // --- Lógica para la página del manual (Verificación de sesión) ---
    // (Asegúrate de que el body de manual.html tenga la clase 'manual-page')
    if (document.body.classList.contains('manual-page')) {
        
        // *** VERIFICACIÓN DE SESIÓN AL CARGAR EL MANUAL ***
        const sessionToken = localStorage.getItem(SESSION_TOKEN_KEY);
        if (!sessionToken) {
            // Si no hay sesión, redirigir al login
            alert("No ha iniciado sesión. Redirigiendo al login.");
            window.location.href = 'index.html';
            return; 
        }

        // Si la sesión existe, mostrar el botón de cerrar sesión
        const logoutButton = document.createElement('button');
        logoutButton.textContent = 'Cerrar Sesión';
        logoutButton.style.cssText = 'width: 100%; padding: 10px; margin-top: 20px; background-color: #F44336; color: white; border: none; border-radius: 6px; cursor: pointer;';
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem(SESSION_TOKEN_KEY); // Eliminar la sesión
            localStorage.removeItem(WELCOME_NOTIFY_KEY); // Limpiar la notificación (si aplica)
            window.location.href = 'index.html';
        });

        const container = document.querySelector('.container');
        if (container) {
            container.appendChild(logoutButton);
        }
        
        // Lógica de notificaciones, si la tenías configurada...
        // ...
    }
});