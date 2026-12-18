// Supabase invitation and password-reset links can land on any page. Send them to
// the dashboard, where the "choose your password" screen lives, before the app starts.
(function () {
  var h = window.location.hash;
  if (/[#&]type=(invite|recovery)\b/.test(h) && window.location.pathname.indexOf('/admin') !== 0) {
    window.location.replace('/admin' + h);
  }
})();
