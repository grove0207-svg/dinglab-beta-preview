// 화면 파일들이 함께 쓰는 스크립트 — 떠 온 화면은 정적인 HTML이라, 화면 사이의 이동만 여기서 잇는다.
// 이동은 바깥 페이지(index.html)에 알리고, 바깥 페이지가 다음 화면 파일을 연다.
(function () {
  var screen = document.body.getAttribute("data-screen") || "";

  function tell(message) {
    message.source = "dinglab-preview";
    try { window.parent.postMessage(message, "*"); } catch (error) { /* 바깥 페이지 없이 열렸다 */ }
  }
  function go(id) { tell({ go: id }); }

  var note = null;
  var timer = 0;
  function notice(text) {
    if (!note) {
      note = document.createElement("div");
      note.className = "pv-note";
      note.setAttribute("role", "status");
      document.body.appendChild(note);
    }
    note.textContent = "";
    var tag = document.createElement("strong");
    tag.textContent = "미리보기";
    note.appendChild(tag);
    note.appendChild(document.createTextNode(text));
    note.classList.add("pv-on");
    window.clearTimeout(timer);
    timer = window.setTimeout(function () { note.classList.remove("pv-on"); }, 4200);
  }

  // React가 넣어 둔 자리 표시용 action은 쓰지 않는다
  Array.prototype.forEach.call(document.querySelectorAll("form[action]"), function (form) { form.removeAttribute("action"); });

  var LAUNCHER_BY_SLUG = {
    "dingdong-studio": "launcher",
    "long-name-workspace-sample-0123456789": "launcher-w2",
    "sample-commerce": "launcher-w3",
    "sample-commerce-2": "launcher-w4"
  };

  document.addEventListener("submit", function (event) {
    event.preventDefault();
    var form = event.target;
    var submitter = event.submitter;
    var label = ((submitter && (submitter.getAttribute("aria-label") || submitter.textContent)) || "").replace(/\s+/g, " ").trim();
    if (label === "로그아웃") return go("login-signedout");
    if (screen.indexOf("login") === 0) {
      var email = form.querySelector('input[type="email"]');
      var password = form.querySelector('input[type="password"]');
      if ((email && !email.value.trim()) || (password && !password.value)) {
        return notice("이메일과 비밀번호를 아무 값이나 넣고 로그인을 누르면 다음 화면으로 넘어갑니다. 실제 로그인은 아직 연결되지 않았습니다.");
      }
      return go("select");
    }
    if (screen === "select") {
      var match = label.match(/\/([a-z0-9-]+) 선택$/);
      return go((match && LAUNCHER_BY_SLUG[match[1]]) || "launcher");
    }
    if (screen === "launcher-w3-confirm") return go("launcher-w3-enabled");
    notice("이 동작은 아직 연결되지 않았습니다.");
  }, true);

  document.addEventListener("click", function (event) {
    var target = event.target;
    var el = target && target.closest ? target.closest("a[href], button") : null;
    if (!el) return;
    if (el.tagName === "A") {
      var href = el.getAttribute("href") || "";
      event.preventDefault();
      if (href === "/select") return go("select");
      if (/^https?:\/\/crew\./.test(href)) return go("crew");
      if (href === "#") return notice("디자인 미리보기의 예시 링크입니다. 연결된 화면은 아직 없습니다.");
      return notice("이 주소(" + href + ")의 화면은 아직 만들지 않았습니다.");
    }
    if (el.type === "submit" && el.form) return; // submit 쪽에서 처리한다
    var text = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (screen === "launcher-w3" && text === "켜기") return go("launcher-w3-confirm");
    if (screen === "launcher-w3-confirm" && text === "취소") return go("launcher-w3");
    notice("이 버튼은 미리보기에서 동작하지 않습니다.");
  }, true);

  tell({ loaded: screen });
})();
