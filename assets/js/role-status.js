(function () {
  function apply() {
    if (!document.body) return;
    var slug = document.body.getAttribute("data-role");
    if (!slug) return;

    var roles = window.PT_ROLES || [];
    var role = null;
    for (var i = 0; i < roles.length; i++) {
      if (roles[i].slug === slug) {
        role = roles[i];
        break;
      }
    }
    if (!role || role.status !== "closed") return;

    var posting = document.getElementById("job-posting");
    if (posting && posting.parentNode) {
      posting.parentNode.removeChild(posting);
    }

    var banner = document.getElementById("role-closed");
    if (banner) banner.hidden = false;

    var applyBlock = document.getElementById("apply");
    if (applyBlock) applyBlock.hidden = true;

    var bar = document.querySelector(".job-apply-bar");
    if (bar) bar.hidden = true;

    var applyLink = document.querySelector('.job-rail a[href="#apply"]');
    if (applyLink) applyLink.hidden = true;

    var note = document.querySelector(".job-rail-note");
    if (note) note.hidden = true;
  }

  window.PT_applyRoleStatus = apply;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
})();
