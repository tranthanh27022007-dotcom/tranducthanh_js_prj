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
  saveUser: function(userData) {
    // Lấy danh sách người dùng hiện có
    const users = this.getUsers();
    // Tạo object cho người dùng mới với ID duy nhất
    const newUser = {
      id: Date.now(),
      name: userData.name,
      email: userData.email,
      password: userData.password,
      createdAt: new Date().toISOString()
    };
    // Thêm người dùng mới vào danh sách
    users.push(newUser);
    // Lưu danh sách người dùng cập nhật vào localStorage
    localStorage.setItem('users', JSON.stringify(users));
  },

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

  saveFormData: function(formData) {
    localStorage.setItem('registerFormData', JSON.stringify(formData));
  },

  // Lấy dữ liệu form tạm từ localStorage
  getFormData: function() {
    const data = localStorage.getItem('registerFormData');
    if (data !== null) {
      return JSON.parse(data);
    } else {
      return null;
    }
  },

  // Xóa dữ liệu form tạm (sau khi đăng ký thành công)
  clearFormData: function() {
    localStorage.removeItem('registerFormData');
  },

  saveUserData: function(userData) {
    localStorage.setItem('userData', JSON.stringify(userData));
  },

  // Lấy dữ liệu người dùng đã đăng ký
  getUserData: function() {
    const data = localStorage.getItem('userData');
    if (data !== null) {
      return JSON.parse(data);
    } else {
      return null;
    }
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
  nameInput: null,               
  emailInput: null,            
  passwordInput1: null,         
  passwordInput2: null,          
  checkboxInput: null,         
  submitBtn: null,              
  passwordIcons: null           
};

// Hàm khởi tạo tất cả DOM elements
function initializeDOMElements() {
  DOMElements.form = document.querySelector('form');
  DOMElements.nameInput = document.getElementById('input-name');
  DOMElements.emailInput = document.getElementById('input-email');
  DOMElements.passwordInput1 = document.getElementById('input-password-1');
  DOMElements.passwordInput2 = document.getElementById('input-password-2');
  DOMElements.checkboxInput = document.getElementById('check');
  DOMElements.submitBtn = document.querySelector('.btn-reg');
  // Lấy tất cả icons mắt (có 2 cái - 1 cho password, 1 cho confirm password)
  DOMElements.passwordIcons = document.querySelectorAll('.input-icon-img');
}

const Validators = {
  // Kiểm tra họ và tên
  validateName: function(name) {
    // Xóa khoảng trắng ở đầu và cuối
    const trimmedName = name.trim();

    // Nếu tên trống thì hiển thị lỗi
    if (trimmedName === '') {
      return 'Vui lòng nhập họ và tên';
    }

    // Nếu tên ít hơn 3 ký tự thì hiển thị lỗi
    if (trimmedName.length < 3) {
      return 'Họ và tên phải từ 3 ký tự trở lên';
    }

    // Nếu tên hợp lệ thì trả về null (không có lỗi)
    return null;
  },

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

  // Kiểm tra mật khẩu có đúng yêu cầu không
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

  // Kiểm tra xác nhận mật khẩu có khớp với mật khẩu không
  validatePasswordConfirm: function(pwd1, pwd2) {
    // Nếu xác nhận mật khẩu trống thì hiển thị lỗi
    if (pwd2 === '') {
      return 'Vui lòng xác nhận mật khẩu';
    }

    // Nếu hai mật khẩu không khớp thì hiển thị lỗi
    if (pwd1 !== pwd2) {
      return 'Mật khẩu không khớp';
    }

    // Nếu mật khẩu khớp thì trả về null (không có lỗi)
    return null;
  },

  // Kiểm tra checkbox đồng ý điều khoản có được chọn không
  validateCheckbox: function(isChecked) {
    // Nếu checkbox không được chọn thì hiển thị lỗi
    if (!isChecked) {
      return 'Vui lòng đồng ý với điều khoản sử dụng';
    }

    // Nếu checkbox được chọn thì trả về null (không có lỗi)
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

    // Thay đổi màu border của input thành đỏ
    input.style.borderColor = '#e74c3c';
    // Thay đổi màu background của input thành màu nền nhạt
    input.style.backgroundColor = '#fadbd8';
  },

  // Ẩn thông báo lỗi
  removeError: function(input) {
    // Lấy phần tử cha của input
    const wrapper = input.parentElement;
    // Tìm thông báo lỗi nếu có
    const errorSpan = wrapper.querySelector('.error-text');

    // Nếu có thông báo lỗi thì xóa nó
    if (errorSpan !== null) {
      errorSpan.remove();
    }

    // Trả về màu border bình thường
    input.style.borderColor = '';
    // Trả về màu background bình thường
    input.style.backgroundColor = '';
  },

  // Hiển thị lỗi cho checkbox
  showCheckboxError: function(message) {
    // Lấy phần tử cha của checkbox
    const wrapper = DOMElements.checkboxInput.parentElement;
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
  },

  // Ẩn lỗi checkbox
  removeCheckboxError: function() {
    // Lấy phần tử cha của checkbox
    const wrapper = DOMElements.checkboxInput.parentElement;
    // Tìm thông báo lỗi nếu có
    const errorSpan = wrapper.querySelector('.error-text');

    // Nếu có thông báo lỗi thì xóa nó
    if (errorSpan !== null) {
      errorSpan.remove();
    }
  }
};

const NotificationManager = {
  showSuccess: function(message) {
    // Tạo div container cho notification
    const notification = document.createElement('div');
    notification.className = 'notification notification-success';

    notification.style.cssText = 'position: fixed; bottom: 20px; right: 20px; background-color: #27ae60; color: white; padding: 15px 20px; border-radius: 5px; box-shadow: 0 2px 10px rgba(0,0,0,0.2); z-index: 9999; font-size: 14px; display: flex; align-items: center; gap: 10px;';

    // Tạo dấu tick (✓)
    const checkmark = document.createElement('span');
    checkmark.textContent = '✓';
    checkmark.style.fontSize = '18px';

    // Tạo span chứa message
    const messageSpan = document.createElement('span');
    messageSpan.textContent = message;

    // Thêm tick và message vào notification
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
    notification.style.cssText = 'position: fixed; bottom: 20px; right: 20px; background-color: #e74c3c; color: white; padding: 15px 20px; border-radius: 5px; box-shadow: 0 2px 10px rgba(0,0,0,0.2); z-index: 9999; font-size: 14px; display: flex; align-items: center; gap: 10px;';

    // Tạo dấu X (✕)
    const cross = document.createElement('span');
    cross.textContent = '✕';
    cross.style.fontSize = '18px';

    // Tạo span chứa message
    const messageSpan = document.createElement('span');
    messageSpan.textContent = message;

    // Thêm X và message vào notification
    notification.appendChild(cross);
    notification.appendChild(messageSpan);
    // Thêm notification vào body
    document.body.appendChild(notification);

    // Tự động xóa notification sau 3 giây
    setTimeout(function() {
      notification.remove();
    }, 3000);
  }
};

const RegisterHandler = {
  // Kiểm tra tất cả các field có hợp lệ không
  validateAllFields: function() {
    // Validate họ và tên
    const nameError = Validators.validateName(DOMElements.nameInput.value);
    // Validate email
    const emailError = Validators.validateEmail(DOMElements.emailInput.value);
    // Validate mật khẩu
    const passwordError = Validators.validatePassword(DOMElements.passwordInput1.value);
    // Validate xác nhận mật khẩu
    const passwordConfirmError = Validators.validatePasswordConfirm(
      DOMElements.passwordInput1.value,
      DOMElements.passwordInput2.value
    );
    // Validate checkbox
    const checkboxError = Validators.validateCheckbox(DOMElements.checkboxInput.checked);

    // Biến để theo dõi xem có lỗi không
    let isValid = true;

    // Nếu tên có lỗi thì hiển thị lỗi
    if (nameError !== null) {
      ErrorHandler.showError(DOMElements.nameInput, nameError);
      isValid = false;
    } else {
      // Nếu tên hợp lệ thì ẩn thông báo lỗi
      ErrorHandler.removeError(DOMElements.nameInput);
    }

    // Nếu email có lỗi thì hiển thị lỗi
    if (emailError !== null) {
      ErrorHandler.showError(DOMElements.emailInput, emailError);
      isValid = false;
    } else {
      // Nếu email hợp lệ thì ẩn thông báo lỗi
      ErrorHandler.removeError(DOMElements.emailInput);
    }

    // Nếu mật khẩu có lỗi thì hiển thị lỗi
    if (passwordError !== null) {
      ErrorHandler.showError(DOMElements.passwordInput1, passwordError);
      isValid = false;
    } else {
      // Nếu mật khẩu hợp lệ thì ẩn thông báo lỗi
      ErrorHandler.removeError(DOMElements.passwordInput1);
    }

    if (passwordConfirmError !== null) {
      ErrorHandler.showError(DOMElements.passwordInput2, passwordConfirmError);
      isValid = false;
    } else {
      // Nếu xác nhận mật khẩu hợp lệ thì ẩn thông báo lỗi
      ErrorHandler.removeError(DOMElements.passwordInput2);
    }

    // Nếu checkbox có lỗi thì hiển thị lỗi
    if (checkboxError !== null) {
      ErrorHandler.showCheckboxError(checkboxError);
      isValid = false;
    } else {
      // Nếu checkbox hợp lệ thì ẩn thông báo lỗi
      ErrorHandler.removeCheckboxError();
    }

    // Trả về true nếu không có lỗi, false nếu có lỗi
    return isValid;
  },

  // Hàm xử lý khi submit form
  handleSubmit: function(event) {
    // Ngăn chặn hành vi mặc định của form (tải lại trang)
    event.preventDefault();

    // Validate tất cả các field
    const isValidForm = this.validateAllFields();

    // Nếu form không hợp lệ thì hiển thị thông báo lỗi và dừng
    if (!isValidForm) {
      NotificationManager.showError('Đã cập nhật!');
      return;
    }

    // Tạo object chứa dữ liệu người dùng mới
    const userData = {
      name: DOMElements.nameInput.value,
      email: DOMElements.emailInput.value,
      password: DOMElements.passwordInput1.value,
      createdAt: new Date().toISOString()
    };

    // Xử lý lưu dữ liệu
    try {
      // Lưu người dùng mới vào localStorage
      LocalStorageManager.saveUser(userData);
      // Lưu dữ liệu người dùng mới
      LocalStorageManager.saveUserData(userData);
      // Xóa dữ liệu form tạm (sau khi đăng ký thành công)
      LocalStorageManager.clearFormData();

      // Hiển thị thông báo thành công - lần 1 (ở góc dưới bên phải)
      NotificationManager.showSuccess('Đã cập nhật!');
      // Hiển thị thông báo thành công - lần 2 (ở góc dưới bên phải)
      NotificationManager.showSuccess('Cập nhật thông tin thành công!');

      // Tạo custom event để thông báo đăng ký thành công
      const customEvent = new CustomEvent('registerSuccess', { detail: userData });
      // Dispatch event để các module khác có thể lắng nghe
      document.dispatchEvent(customEvent);

      // Reset form (xóa tất cả dữ liệu trong input)
      DOMElements.form.reset();

      // Chuyển hướng đến trang đăng nhập sau 2 giây
      setTimeout(function() {
        window.location.href = '/All_folder/pages/login.html';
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

  // Khi người dùng nhập họ tên, ẩn thông báo lỗi
  DOMElements.nameInput.addEventListener('input', function() {
    ErrorHandler.removeError(DOMElements.nameInput);
    // Lưu dữ liệu form tạm khi người dùng nhập
    const formData = {
      name: DOMElements.nameInput.value,
      email: DOMElements.emailInput.value
    };
    LocalStorageManager.saveFormData(formData);
  });

  // Khi người dùng nhập email, ẩn thông báo lỗi
  DOMElements.emailInput.addEventListener('input', function() {
    ErrorHandler.removeError(DOMElements.emailInput);
    // Lưu dữ liệu form tạm khi người dùng nhập
    const formData = {
      name: DOMElements.nameInput.value,
      email: DOMElements.emailInput.value
    };
    LocalStorageManager.saveFormData(formData);
  });

  // Khi người dùng nhập mật khẩu, ��n thông báo lỗi
  DOMElements.passwordInput1.addEventListener('input', function() {
    ErrorHandler.removeError(DOMElements.passwordInput1);
    // Cũng xóa lỗi của input xác nhận mật khẩu
    ErrorHandler.removeError(DOMElements.passwordInput2);
  });

  // Khi người dùng nhập xác nhận mật khẩu, ẩn thông báo lỗi
  DOMElements.passwordInput2.addEventListener('input', function() {
    ErrorHandler.removeError(DOMElements.passwordInput2);
  });

  // Khi người dùng thay đổi checkbox, xóa thông báo lỗi
  DOMElements.checkboxInput.addEventListener('change', function() {
    ErrorHandler.removeCheckboxError();
  });

  // *** VALIDATION KHI RỜI KHỎI INPUT (BLUR) ***
  // Validate họ tên khi người dùng rời khỏi input
  DOMElements.nameInput.addEventListener('blur', function() {
    const error = Validators.validateName(DOMElements.nameInput.value);
    if (error !== null) {
      ErrorHandler.showError(DOMElements.nameInput, error);
    }
  });

  // Validate email khi người dùng rời khỏi input
  DOMElements.emailInput.addEventListener('blur', function() {
    const error = Validators.validateEmail(DOMElements.emailInput.value);
    if (error !== null) {
      ErrorHandler.showError(DOMElements.emailInput, error);
    }
  });

  // Validate mật khẩu khi người dùng rời khỏi input
  DOMElements.passwordInput1.addEventListener('blur', function() {
    const error = Validators.validatePassword(DOMElements.passwordInput1.value);
    if (error !== null) {
      ErrorHandler.showError(DOMElements.passwordInput1, error);
    }
  });

  // Validate xác nhận mật khẩu khi người dùng rời khỏi input
  DOMElements.passwordInput2.addEventListener('blur', function() {
    const error = Validators.validatePasswordConfirm(
      DOMElements.passwordInput1.value,
      DOMElements.passwordInput2.value
    );
    if (error !== null) {
      ErrorHandler.showError(DOMElements.passwordInput2, error);
    }
  });

  // Khi người dùng nhấn nút "Đăng ký"
  DOMElements.form.addEventListener('submit', function(event) {
    RegisterHandler.handleSubmit(event);
  });

  // Duyệt qua tất cả icons mắt (có 2 cái)
  let iconIndex = 0;
  DOMElements.passwordIcons.forEach(function(icon) {
    // Thêm con trỏ chuột thành hình ngón tay
    icon.style.cursor = 'pointer';
    // Khi người dùng click vào icon
    icon.addEventListener('click', function() {
      // Xác định input nào được click
      let input;
      if (iconIndex === 0) {
        // Icon đầu tiên là cho input mật khẩu
        input = DOMElements.passwordInput1;
      } else {
        // Icon thứ hai là cho input xác nhận mật khẩu
        input = DOMElements.passwordInput2;
      }

      // Nếu input type là 'password' thì đổi thành 'text' để hiện mật khẩu
      if (input.type === 'password') {
        input.type = 'text';
      } else {
        // Nếu input type là 'text' thì đổi thành 'password' để ẩn mật khẩu
        input.type = 'password';
      }

      iconIndex = iconIndex + 1;
      if (iconIndex >= 2) {
        iconIndex = 0;
      }
    });
  });

  // Lấy dữ liệu form tạm từ localStorage
  const savedData = LocalStorageManager.getFormData();
  // Nếu có dữ liệu tạm thì điền vào form
  if (savedData !== null) {
    DOMElements.nameInput.value = savedData.name;
    DOMElements.emailInput.value = savedData.email;
  }
  document.addEventListener('registerSuccess', function(event) {
    console.log('Người dùng mới đã đăng ký:', event.detail);
  });
});