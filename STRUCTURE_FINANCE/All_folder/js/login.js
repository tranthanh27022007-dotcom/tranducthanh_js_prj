const mockUsers = [
  {
    id: 1,
    name: 'Admin',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    id: 2,
    name: 'User Demo',
    email: 'user@example.com',
    password: 'user123',
    role: 'user'
  }
];

const LocalStorageManager = {
  // Lấy danh sách tất cả người dùng từ localStorage
  getUsers: function() {
    const data = localStorage.getItem('users');
    // Nếu có dữ liệu trong localStorage thì trả về dưới dạng object
    if (data !== null) {
      return JSON.parse(data);
    } else {
      // Nếu không có thì trả về mảng rỗng
      return [];
    }
  },

  // Lưu thông tin session của người dùng đã đăng nhập
  saveLoginSession: function(userData) {
    // Tạo object chứa thông tin session
    const sessionData = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      loginTime: new Date().toISOString() // Lưu thời gian đăng nhập
    };
    // Lưu vào localStorage với key là 'currentUser'
    localStorage.setItem('currentUser', JSON.stringify(sessionData));
  },

  // Lấy thông tin session của người dùng hiện tại
  getLoginSession: function() {
    const data = localStorage.getItem('currentUser');
    if (data !== null) {
      return JSON.parse(data);
    } else {
      return null;
    }
  },

  // Lưu email khi checkbox "Ghi nhớ đăng nhập" được chọn
  saveRememberMe: function(email) {
    localStorage.setItem('rememberEmail', email);
  },

  // Lấy email đã lưu từ lần đăng nhập trước
  getRememberEmail: function() {
    const email = localStorage.getItem('rememberEmail');
    if (email !== null) {
      return email;
    } else {
      return '';
    }
  },

  // Xóa email đã lưu
  clearRememberMe: function() {
    localStorage.removeItem('rememberEmail');
  },

  // Xóa session khi người dùng đăng xuất
  clearLoginSession: function() {
    localStorage.removeItem('currentUser');
  },

  initializeUsers: function() {
    const existingUsers = localStorage.getItem('users');
    if (existingUsers === null) {
      localStorage.setItem('users', JSON.stringify(mockUsers));
    }
  }
};

const DOMElements = {
  form: null,                    
  emailInput: null,            
  passwordInput: null,          
  rememberCheckbox: null,     
  submitBtn: null,              
  passwordIcon: null            
};

// Hàm khởi tạo tất cả DOM elements
function initializeDOMElements() {
  DOMElements.form = document.querySelector('form');
  DOMElements.emailInput = document.getElementById('login-input-email');
  DOMElements.passwordInput = document.getElementById('login-input-password');
  DOMElements.rememberCheckbox = document.getElementById('remember');
  DOMElements.submitBtn = document.querySelector('.btn-submit');
  // Lấy icon mắt (cần chỉnh sửa selector nếu cần)
  const passwordIcons = document.querySelectorAll('.input-icon');
  if (passwordIcons.length > 1) {
    DOMElements.passwordIcon = passwordIcons[1];
  } else if (passwordIcons.length === 1) {
    DOMElements.passwordIcon = passwordIcons[0];
  }
}

const Validators = {
  // Kiểm tra email có hợp lệ không
  validateEmail: function(email) {
    const trimmedEmail = email.trim();

    // Nếu email trống thì hiển thị lỗi
    if (trimmedEmail === '') {
      return 'Vui lòng nhập email';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValidEmail = emailRegex.test(trimmedEmail);

    if (!isValidEmail) {
      return 'Email không hợp lệ';
    }

    // Nếu email hợp lệ thì trả về null (không có lỗi)
    return null;
  },

  // Kiểm tra password có đúng yêu cầu không
  validatePassword: function(password) {
    // Nếu password trống thì hiển thị lỗi
    if (password === '') {
      return 'Vui lòng nhập mật khẩu';
    }

    // Nếu password ít hơn 6 ký tự thì hiển thị lỗi
    if (password.length < 6) {
      return 'Mật khẩu phải từ 6 ký tự trở lên';
    }

    // Nếu password hợp lệ thì trả về null (không có lỗi)
    return null;
  },

  // So sánh email và password với dữ liệu trong localStorage
  checkUserExists: function(email, password) {
    const users = LocalStorageManager.getUsers();

    // Duyệt qua từng user trong danh sách
    for (let i = 0; i < users.length; i = i + 1) {
      const user = users[i];

      // Nếu tìm thấy user có email và password khớp thì trả về user đó
      if (user.email === email && user.password === password) {
        return user;
      }
    }

    // Nếu không tìm thấy user nào thì trả về null
    return null;
  }
};

const ErrorHandler = {
  // Hiển thị thông báo lỗi dưới input
  showError: function(input, message) {
    // Lấy phần tử cha của input (wrapper)
    const wrapper = input.parentElement;
    // Kiểm tra xem có thông báo lỗi trước đó không
    const existingError = wrapper.querySelector('.error-text');

    // Nếu chưa có thông báo lỗi thì tạo mới
    if (existingError === null) {
      const errorSpan = document.createElement('span');
      errorSpan.className = 'error-text';
      errorSpan.textContent = message;
      // Thêm CSS inline để style thông báo lỗi
      errorSpan.style.cssText = 'color: #e74c3c; font-size: 12px; display: block; margin-top: 5px;';
      // Thêm thông báo lỗi vào wrapper
      wrapper.appendChild(errorSpan);
    } else {
      // Nếu đã có thông báo lỗi thì cập nhật nội dung
      existingError.textContent = message;
    }

    input.style.borderColor = '#e74c3c';
    input.style.backgroundColor = '#fadbd8';
  },

  // Ẩn thông báo l���i
  removeError: function(input) {
    // Lấy phần tử cha của input
    const wrapper = input.parentElement;
    // Tìm thông báo lỗi nếu có
    const errorSpan = wrapper.querySelector('.error-text');

    // Nếu có thông báo lỗi thì xóa nó
    if (errorSpan !== null) {
      errorSpan.remove();
    }
    input.style.borderColor = '';
    input.style.backgroundColor = '';
  }
};

const NotificationManager = {
  showSuccess: function(message) {
    // Tạo div container cho notification
    const notification = document.createElement('div');
    notification.className = 'notification notification-success';
    notification.style.cssText = 'position: fixed; bottom: 20px; right: 20px; background-color: #27ae60; color: white; padding: 15px 20px; border-radius: 5px; box-shadow: 0 2px 10px rgba(0,0,0,0.2); z-index: 9999; font-size: 14px; display: flex; align-items: center; gap: 10px;';

    const checkmark = document.createElement('span');
    checkmark.textContent = '✓';
    checkmark.style.fontSize = '18px';

    const messageSpan = document.createElement('span');
    messageSpan.textContent = message;

    notification.appendChild(checkmark);
    notification.appendChild(messageSpan);
    // Thêm notification vào body
    document.body.appendChild(notification);

    // Tự động xóa notification sau 3 giây
    setTimeout(function() {
      notification.remove();
    }, 3000);
  },

  showError: function(message) {
    // Tạo div container cho notification
    const notification = document.createElement('div');
    notification.className = 'notification notification-error';
    // Thêm CSS inline để style notification
    notification.style.cssText = 'position: fixed; bottom: 20px; right: 20px; background-color: #e74c3c; color: white; padding: 15px 20px; border-radius: 5px; box-shadow: 0 2px 10px rgba(0,0,0,0.2); z-index: 9999; font-size: 14px; display: flex; align-items: center; gap: 10px;';

    const cross = document.createElement('span');
    cross.textContent = '✕';
    cross.style.fontSize = '18px';

    const messageSpan = document.createElement('span');
    messageSpan.textContent = message;

    notification.appendChild(cross);
    notification.appendChild(messageSpan);
    // Thêm notification vào body
    document.body.appendChild(notification);

    setTimeout(function() {
      notification.remove();
    }, 3000);
  }
};

const LoginHandler = {
  // Kiểm tra tất cả các field có hợp lệ không
  validateAllFields: function() {
    // Validate email
    const emailError = Validators.validateEmail(DOMElements.emailInput.value);
    // Validate password
    const passwordError = Validators.validatePassword(DOMElements.passwordInput.value);

    let isValid = true;

    if (emailError !== null) {
      ErrorHandler.showError(DOMElements.emailInput, emailError);
      isValid = false;
    } else {
      // Nếu email hợp lệ thì ẩn thông báo lỗi
      ErrorHandler.removeError(DOMElements.emailInput);
    }

    if (passwordError !== null) {
      ErrorHandler.showError(DOMElements.passwordInput, passwordError);
      isValid = false;
    } else {
      // Nếu password hợp lệ thì ẩn thông báo lỗi
      ErrorHandler.removeError(DOMElements.passwordInput);
    }

    return isValid;
  },

  // Hàm xử lý khi submit form
  handleSubmit: function(event) {
    event.preventDefault();

    // Validate tất cả các field
    const isValidForm = this.validateAllFields();

    // Nếu form không hợp lệ thì hiển thị thông báo lỗi và dừng
    if (!isValidForm) {
      NotificationManager.showError('Vui lòng kiểm tra lại thông tin');
      return;
    }

    // Lấy giá trị email và password từ input
    const email = DOMElements.emailInput.value;
    const password = DOMElements.passwordInput.value;

    // Kiểm tra xem tài khoản có tồn tại không
    const user = Validators.checkUserExists(email, password);

    // Nếu tài khoản không tồn tại thì hiển thị thông báo lỗi
    if (user === null) {
      NotificationManager.showError('Email hoặc mật khẩu không chính xác');
      ErrorHandler.showError(DOMElements.emailInput, 'Tài khoản không tồn tại');
      return;
    }

    // Nếu tài khoản tồn tại thì lưu session và xử lý tiếp
    try {
      // Lưu thông tin session của người dùng
      LocalStorageManager.saveLoginSession(user);

      // Nếu checkbox "Ghi nhớ đăng nhập" được chọn thì lưu email
      if (DOMElements.rememberCheckbox.checked) {
        LocalStorageManager.saveRememberMe(email);
      } else {
        // Nếu không chọn thì xóa email đã lưu
        LocalStorageManager.clearRememberMe();
      }

      // Hiển thị thông báo thành công (ở góc dưới bên phải)
      NotificationManager.showSuccess('Đăng nhập thành công!');

      // Tạo custom event để thông báo đăng nhập thành công
      const customEvent = new CustomEvent('loginSuccess', { detail: user });
      // Dispatch event để các module khác có thể lắng nghe
      document.dispatchEvent(customEvent);

      // Chuyển hướng đến trang home sau 2 giây
      setTimeout(function() {
        window.location.href = '/All_folder/pages/home.html';
      }, 2000);
    } catch (error) {
      // Nếu có lỗi xảy ra trong quá trình xử lý
      NotificationManager.showError('Có lỗi xảy ra. Vui lòng thử lại!');
      console.error(error);
    }
  }
};

document.addEventListener('DOMContentLoaded', function() {
  // Khởi tạo tất cả DOM elements
  initializeDOMElements();
  // Khởi tạo dữ liệu người dùng
  LocalStorageManager.initializeUsers();
  // Khi người dùng nhập email, ẩn thông báo lỗi
  DOMElements.emailInput.addEventListener('input', function() {
    ErrorHandler.removeError(DOMElements.emailInput);
  });

  // Khi người dùng nhập password, ẩn thông báo lỗi
  DOMElements.passwordInput.addEventListener('input', function() {
    ErrorHandler.removeError(DOMElements.passwordInput);
  });
  // Validate email khi người dùng rời khỏi input email
  DOMElements.emailInput.addEventListener('blur', function() {
    const error = Validators.validateEmail(DOMElements.emailInput.value);
    if (error !== null) {
      ErrorHandler.showError(DOMElements.emailInput, error);
    }
  });

  // Validate password khi người dùng rời khỏi input password
  DOMElements.passwordInput.addEventListener('blur', function() {
    const error = Validators.validatePassword(DOMElements.passwordInput.value);
    if (error !== null) {
      ErrorHandler.showError(DOMElements.passwordInput, error);
    }
  });
  // Khi người dùng nhấn nút "Đăng nhập"
  DOMElements.form.addEventListener('submit', function(event) {
    LoginHandler.handleSubmit(event);
  });

  // Khi người dùng click vào icon mắt
  if (DOMElements.passwordIcon !== null) {
    DOMElements.passwordIcon.style.cursor = 'pointer';
    DOMElements.passwordIcon.addEventListener('click', function() {
      // Nếu input type là 'password' thì đổi thành 'text' để hiện mật khẩu
      if (DOMElements.passwordInput.type === 'password') {
        DOMElements.passwordInput.type = 'text';
      } else {
        // Nếu input type là 'text' thì đổi thành 'password' để ẩn mật khẩu
        DOMElements.passwordInput.type = 'password';
      }
    });
  }

  // Lấy email đã lưu từ lần đăng nhập trước
  const rememberEmail = LocalStorageManager.getRememberEmail();
  // Nếu có email lưu thì điền vào input và check checkbox
  if (rememberEmail !== '') {
    DOMElements.emailInput.value = rememberEmail;
    DOMElements.rememberCheckbox.checked = true;
  }
  // Kiểm tra xem người dùng đã đăng nhập trước đó không
  const currentUser = LocalStorageManager.getLoginSession();
  if (currentUser !== null) {
    console.log('Người dùng đã đăng nhập trước đó:', currentUser.name);
    // Có thể tự động redirect đến trang home nếu muốn
  }
  // Lắng nghe sự kiện đăng nhập thành công
  document.addEventListener('loginSuccess', function(event) {
    console.log('Người dùng đã đăng nhập:', event.detail);
    // Có thể làm các hành động tiếp theo ở đây
  });
});