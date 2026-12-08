(function () {
  function openRoles(roles) {
    return (roles || [])
      .filter(function (role) {
        return role && role.status === "open";
      })
      .sort(function (a, b) {
        if (a.date_posted === b.date_posted) return 0;
        return a.date_posted < b.date_posted ? 1 : -1;
      });
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function safeSlug(slug) {
    return /^[a-z0-9-]+$/.test(slug) ? slug : "";
  }

  function render(roles) {
    var open = openRoles(roles).filter(function (role) {
      return safeSlug(role.slug);
    });
    var list = document.getElementById("role-list");

    if (list) {
      if (!open.length) {
        list.innerHTML =
          '<p class="careers-note">No open roles right now. If you\'d like to be considered for future work, email <a href="mailto:hello@professortown.com">hello@professortown.com</a> with your resume and a line on the kind of work you do best.</p>';
      } else {
        list.innerHTML = open
          .map(function (role) {
            return (
              '<a class="role-card" href="/careers/' +
              role.slug +
              '/"><h3>' +
              escapeHtml(role.title) +
              '</h3><p class="role-card-meta">' +
              escapeHtml(role.type_location) +
              '</p><p class="role-card-pay">' +
              escapeHtml(role.pay_hours_start) +
              "</p><p>" +
              escapeHtml(role.summary) +
              '</p><span class="role-card-go">View the role and apply</span></a>'
            );
          })
          .join("");
      }
    }

    var script = document.getElementById("careers-jsonld");
    if (script) {
      var data = null;
      try {
        data = JSON.parse(script.textContent);
      } catch (error) {
        data = null;
      }
      if (data && data.mainEntity) {
        data.mainEntity.itemListElement = open.map(function (role, index) {
          return {
            "@type": "ListItem",
            position: index + 1,
            url: "https://professortown.com/careers/" + role.slug + "/",
            name: role.title,
          };
        });
        script.textContent = JSON.stringify(data);
      }
    }

    return open;
  }

  window.PT_renderOpenRoles = function (roles) {
    return render(roles || window.PT_ROLES || []);
  };

  window.PT_renderOpenRoles();
})();
