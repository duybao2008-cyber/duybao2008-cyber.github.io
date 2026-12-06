// Cấu hình Firebase Web App (miễn phí Spark Plan - 0đ)
// Sau khi tạo Project trên https://console.firebase.google.com/ -> Thêm ứng dụng Web (</>)
// Dán 6 giá trị firebaseConfig vào đây:
window.ADMIN_EMAIL = "duybaodt26112008@gmail.com";

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyB5NzGubYwMekcYRm9VbI68EPqaiqi7tQo",
  authDomain: "duybao-portfolio.firebaseapp.com",
  projectId: "duybao-portfolio",
  storageBucket: "duybao-portfolio.firebasestorage.app",
  messagingSenderId: "173433212818",
  appId: "1:173433212818:web:412ecd67da2a07b7fd7b4b",
};

window.isFirebaseConfigured = function () {
  const c = window.FIREBASE_CONFIG || {};
  return Boolean(c.apiKey && c.projectId && c.authDomain);
};
