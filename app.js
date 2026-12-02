var CFG = {
          apiKey: "AIzaSyDOpTWEgKJm6VFU5T-6ZvK18ap0eq5NQQU",
          authDomain: "ssclass-17.firebaseapp.com",
          projectId: "ssclass-17",
          storageBucket: "ssclass-17.firebasestorage.app",
          messagingSenderId: "1063885770580",
          appId: "1:1063885770580:web:e81ebfbcee33e24a3a42c1",
        },
        TEACHER = "17sangiri@gmail.com",
        VAPID =
          "BMH87XN7YoczUTuQHCZal3yRb_NgJtbtATPampoU7oWmhEhxkmx56xaY2JVyu8968oKn0PU7Bm4CJiSHzaAeYr0",
        CLOUD = "msi0libt",
        PRESET = "ssclass",
        DEL_WORKER = "",
        DOM = "@ssclass.app";
      firebase.initializeApp(CFG);
      var auth = firebase.auth(),
        fs = firebase.firestore();
      try {
        fs.settings({ experimentalAutoDetectLongPolling: !0 });
      } catch (e) {}
      var authPersistenceReady = auth
        .setPersistence(firebase.auth.Auth.Persistence.LOCAL)
        .catch(function (e) {
          console.warn(
            "Firebase login persistence is unavailable:",
            (e && e.code) || e,
          );
        });
      // Warm up the database connection while the login screen is shown,
      // so the first account load after sign-in is faster.
      setTimeout(function () {
        fs.collection("settings").doc("upi").get().catch(function () {});
      }, 0);
      navigator.storage &&
        navigator.storage.persist &&
        navigator.storage.persist().catch(function (e) {
          console.warn("Persistent browser storage was not granted:", e);
        });
      fs.enablePersistence({ synchronizeTabs: !0 }).catch(function (e) {
        console.warn(
          "Firestore offline persistence is unavailable:",
          (e && e.code) || e,
        );
      });
      var CLASSES = ["IX", "X", "XI", "XII"],
        S = {
          attempts: [],
          secrets: [],
          students: [],
          live: [],
          board: [],
          rec: [],
          mat: [],
          special: [],
          pay: [],
          ok: [],
          dues: [],
          settings: [],
          usage: [],
          activity: [],
          results: [],
          tests: [],
          reminders: [],
          notices: [],
          hw: [],
          formulas: [],
          leaderboards: [],
          attendance: [],
          submissions: [],
          progress: [],
          doubts: [],
          _c: {},
        },
        me = null,
        isT = !1,
        tab = "home",
        unsubs = [],
        _signingUp = !1;
      function $(e) {
        return document.getElementById(e);
      }
      function esc(e) {
        var t = document.createElement("div");
        return ((t.textContent = null == e ? "" : String(e)), t.innerHTML);
      }
      function qa(e) {
        return esc(e).replace(/"/g, "&quot;");
      }
      function safe(e) {
        return /^https?:\/\//i.test(e) ? e : "#";
      }
      function mode(e) {
        ($("fS").classList.toggle("hide", "s" !== e),
          $("fR").classList.toggle("hide", "r" !== e),
          $("fT").classList.toggle("hide", "t" !== e),
          $("tS").classList.toggle("on", "t" !== e),
          $("tT").classList.toggle("on", "t" === e),
          "r" === e &&
            $("rcls") &&
            !$("rcls").options.length &&
            ($("rcls").innerHTML = CLASSES.map(function (e) {
              return '<option value="' + e + '">Class ' + e + "</option>";
            }).join("")));
      }
      var pend = !1;
      function busy() {
        var e = document.activeElement;
        return !(
          !e ||
          !$("view").contains(e) ||
          ("INPUT" !== e.tagName && "SELECT" !== e.tagName)
        );
      }
      var _srRaf = 0,
        _uiHold = 0,
        _holdTm = null;
      function holdUi(e) {
        ((_uiHold = Date.now() + (e || 240)),
          _holdTm && clearTimeout(_holdTm),
          (_holdTm = setTimeout(function () {
            pend &&
              Date.now() >= _uiHold &&
              !busy() &&
              ((pend = !1), requestAnimationFrame(render));
          }, e || 250)));
      }
      function softRender() {
        if (qz) {
          var e = attOf(qz.t._id);
          if (!e || !e.submitted) return;
          ((qz = null), clearInterval(qtm));
        }
        ($("viewer") && $("viewer").classList.contains("on")) ||
        ($("aibox") && $("aibox").classList.contains("on")) ||
        ($("modal") && $("modal").classList.contains("on")) ||
        ($("liveboard") && $("liveboard").classList.contains("on")) ||
        busy() ||
        Date.now() < _uiHold
          ? (pend = !0)
          : (_srRaf && clearTimeout(_srRaf),
            (_srRaf = setTimeout(
              function () {
                ((_srRaf = 0),
                  busy() || Date.now() < _uiHold
                    ? (pend = !0)
                    : requestAnimationFrame(function () {
                        var e = $("view"),
                          t = e ? e.scrollTop : 0;
                        (render(), e && t > 0 && (e.scrollTop = t));
                      }));
              },
              Date.now() < _burstUntil ? 450 : 220,
            )));
      }
      function listen(e, t) {
        unsubs.push(
          (t || fs.collection(e)).onSnapshot(
            function (t) {
              ((S[e] = t.docs.map(function (e) {
                var t = e.data();
                return ((t._id = e.id), t);
              })),
                ("ok" === e || "activity" === e || "usage" === e) &&
                  rebuildFastMaps(e),
                ("students" !== e && "secrets" !== e) || mergeSec(),
                "pay" === e && isT && checkNewPay(),
                me && (saveStateCache(), softRender()));
            },
            function (t) {
              console.log(e, t.code);
            },
          ),
        );
      }
      function listenDoc(e, t) {
        unsubs.push(
          t.onSnapshot(
            function (n) {
              var i = n.exists ? Object.assign({ _id: n.id }, n.data()) : null;
              S[e] = i ? [i] : [];
              me && (saveStateCache(), softRender());
            },
            function (n) {
              console.log(e, n.code);
            },
          ),
        );
      }
      function listenC(e, t) {
        unsubs.push(
          fs
            .collection("classes")
            .doc(t)
            .collection(e)
            .onSnapshot(
              function (n) {
                ((S._c[e + "|" + t] = n.docs.map(function (e) {
                  var t = e.data();
                  return ((t._id = e.id), t);
                })),
                  (S[e] = Object.keys(S._c)
                    .filter(function (t) {
                      return 0 === t.indexOf(e + "|");
                    })
                    .reduce(function (e, t) {
                      return e.concat(S._c[t]);
                    }, [])),
                  me && (saveStateCache(), softRender()));
              },
              function (n) {
                console.log(e, t, n.code);
              },
            ),
        );
      }
      function stopAll() {
        (clearInterval(hb),
          clearInterval(qtm),
          (qz = null),
          (rv = null),
          (selStu = null),
          (_seenPay = null),
          unsubs.forEach(function (e) {
            e();
          }),
          (unsubs = []),
          (S = {
            attempts: [],
            secrets: [],
            students: [],
            live: [],
            board: [],
            rec: [],
            mat: [],
            special: [],
            pay: [],
            ok: [],
            dues: [],
            settings: [],
            usage: [],
            activity: [],
            results: [],
            tests: [],
            reminders: [],
            notices: [],
            hw: [],
            formulas: [],
            leaderboards: [],
            attendance: [],
            submissions: [],
            progress: [],
            doubts: [],
            _c: {},
          }));
      }
      function msg(e) {
        $("lm").textContent = e;
      }
      function authMsg(e, t) {
        var n = (e && e.code) || "";
        var badCredential =
          n === "auth/invalid-credential" ||
          n === "auth/wrong-password" ||
          n === "auth/user-not-found" ||
          n === "auth/invalid-email";
        return "auth/network-request-failed" === n
          ? "No internet connection."
          : "auth/too-many-requests" === n
            ? "Too many attempts. Wait a few minutes and try again."
            : "auth/operation-not-allowed" === n
              ? "Email/Password login is not enabled in Firebase."
              : "auth/unauthorized-domain" === n
                ? "This website is not in Firebase Authorized domains."
                : "auth/user-disabled" === n
                  ? "This account is disabled. Contact your teacher."
                  : n.indexOf("api-key") > -1
                    ? "App is not set up correctly (check the Firebase config)."
                    : badCredential
                      ? "t" === t
                        ? "Wrong email or password."
                        : "Wrong ID or password."
                      : (e && e.message) ||
                        "Could not sign in. Please try again.";
      }
      async function sLogin() {
        var e = $("fS").querySelector("button");
        if (e.disabled) return;
        var t = $("sid").value.trim().toLowerCase(),
          n = $("spw").value;
        msg("");
        if (!t || !n) return msg("Enter ID and password.");

        setBusy(e, !0);
        var alreadySignedIn =
          auth.currentUser &&
          (auth.currentUser.email || "").toLowerCase() === t + DOM;
        try {
          // Some phone browsers never settle setPersistence; never let that
          // block the login button forever.
          await withTimeout(authPersistenceReady, 1500).catch(function () {});
          var result = await withTimeout(
            auth.signInWithEmailAndPassword(t + DOM, n),
            12e3,
          );
          // Normally onAuthStateChanged loads the account. When the same
          // session is reused (or the auth event is missed), load it directly.
          if (alreadySignedIn && !me && result && result.user) {
            loadStudentAccount(result.user, t.toUpperCase());
          } else if (result && result.user) {
            var _u = result.user;
            setTimeout(function () {
              if (
                !me &&
                auth.currentUser &&
                auth.currentUser.uid === _u.uid &&
                e.disabled
              )
                loadStudentAccount(_u, t.toUpperCase());
            }, 3e3);
          }
        } catch (err) {
          setBusy(e, !1);
          msg(
            err && err.timeout
              ? "Network is slow. Please check your internet and try again."
              : authMsg(err, "s"),
          );
        }
      }
      async function sSignup() {
        var e = $("fR").querySelector("button");
        if (!e.disabled) {
          msg("");
          var t = $("rname").value.trim(),
            n = $("rcls").value || CLASSES[0],
            i = $("rbyear").value.trim(),
            a = $("rph").value.replace(/\D/g, ""),
            s = $("rpw").value,
            o = (t.split(/\s+/)[0] || "")
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, "");
          if (o)
            if (/^(19|20)\d{2}$/.test(i))
              if (a.length < 10) msg("Enter a 10-digit phone number.");
              else if (s.length < 6)
                msg("Password must be at least 6 characters.");
              else {
                a = a.slice(-10);
                var r = o + i,
                  l = r,
                  c = [r, r + a.slice(-2), r + a.slice(-4)];
                (setBusy(e, !0), (_signingUp = !0));
                try {
                  await withTimeout(authPersistenceReady, 1500).catch(function () {});
                  for (var d = null, u = 0; u < c.length; u++) {
                    l = c[u];
                    try {
                      d = await auth.createUserWithEmailAndPassword(
                        l.toLowerCase() + DOM,
                        s,
                      );
                      break;
                    } catch (e) {
                      if (
                        "auth/email-already-in-use" !== e.code ||
                        u === c.length - 1
                      )
                        throw e;
                    }
                  }
                  (await fs
                    .collection("students")
                    .doc(l)
                    .set({
                      name: t,
                      cls: n,
                      fee: 0,
                      discount: 0,
                      discNote: "",
                      ph: a,
                      wa: "91" + a,
                      byear: i,
                      tier: "free",
                      ts: Date.now(),
                    }),
                    await fs.collection("secrets").doc(l).set({ pw: s }),
                    (_signingUp = !1),
                    loadStudentAccount(d.user, l),
                    setTimeout(function () {
                      alert(
                        "Account created! Your Student ID is " +
                          l +
                          " (save this to log in again).",
                      );
                    }, 600));
                } catch (t) {
                  if (
                    ((_signingUp = !1), setBusy(e, !1), auth.currentUser && !me)
                  )
                    try {
                      if (d && d.user) await d.user.delete().catch(function () {});
                      await auth.signOut();
                    } catch (e) {}
                  msg(
                    t && "auth/email-already-in-use" === t.code
                      ? "An account with this name & birth year already exists. Try logging in."
                      : t.message || "Could not create account.",
                  );
                }
              }
            else msg("Enter a 4-digit birth year, like 2008.");
          else msg("Write your name in English letters (A-Z).");
        }
      }
      async function tLogin() {
        var e = $("fT").querySelector("button");
        if (!e.disabled) {
          var t = $("temail").value.trim(),
            n = $("tpw").value;
          if ((msg(""), t && n)) {
            setBusy(e, !0);
            try {
              await withTimeout(
                auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL),
                1e3,
              );
            } catch (e) {}
            withTimeout(auth.signInWithEmailAndPassword(t, n), 12e3).catch(
              function (t) {
                (setBusy(e, !1),
                  msg(
                    t && t.timeout
                      ? "Network is slow. Please check your internet and try again."
                      : authMsg(t, "t"),
                  ));
              },
            );
          } else msg("Enter email and password.");
        }
      }
      function verifyBanner(e) {
        var t = $("vbn");
        if ((t && t.remove(), e && !e.emailVerified)) {
          var n = document.createElement("div");
          ((n.id = "vbn"),
            (n.className = "c"),
            (n.style.margin = "12px 0"),
            (n.innerHTML =
              '<b>Teacher email is not verified</b><p class="mu" style="margin:6px 0">Verify your email before adding students. Check your Inbox and Spam folder.</p><button id="vsend">Send verification email</button><button class="s" id="vchk">I have verified</button>'),
            $("app").insertBefore(n, $("tabs")),
            ($("vsend").onclick = function () {
              e.sendEmailVerification()
                .then(function () {
                  alert(
                    'Verification email sent. Open the link in it, then tap "I have verified".',
                  );
                })
                .catch(function (e) {
                  alert("Could not send the email: " + (e.message || e));
                });
            }),
            ($("vchk").onclick = function () {
              var e = auth.currentUser;
              e.reload()
                .then(function () {
                  return e.getIdToken(!0);
                })
                .then(function () {
                  auth.currentUser.emailVerified
                    ? (verifyBanner(auth.currentUser),
                      alert("Verified! You can add students now."))
                    : alert(
                        "Not verified yet. Did you open the link in the email?",
                      );
                })
                .catch(function (e) {
                  alert("Check failed: " + (e.message || e));
                });
            }));
        }
      }
      function bootDone() {
        document.body.classList.remove("booting");
        var s = $("splash");
        s && s.classList.add("done");
      }
      function bootFail(e) {
        (resetLoginBtns(),
          document.body.classList.contains("booting")
            ? (($("bootspin").style.display = "none"),
              ($("bootmsg").textContent = e),
              $("bootact").classList.remove("hide"),
              ($("bootretry").onclick = function () {
                location.reload();
              }),
              ($("bootout").onclick = function () {
                (clearLastUid(), auth.signOut().then(bootDone, bootDone));
              }))
            : msg(e));
      }
      function fade(e) {
        (e.classList.remove("fadein"),
          e.offsetWidth,
          e.classList.add("fadein"),
          setTimeout(function () {
            e.classList.remove("fadein");
          }, 600));
      }
      function setBusy(e, t) {
        e &&
          (e.dataset.l || (e.dataset.l = e.textContent),
          clearTimeout(e._bt),
          (e.disabled = t),
          (e.textContent = t ? "Signing in..." : e.dataset.l),
          t &&
            (e._bt = setTimeout(function () {
              e.disabled && ((e.disabled = !1), (e.textContent = e.dataset.l));
            }, 15e3)));
      }
      function loginBtns() {
        return [
          $("fS").querySelector("button"),
          $("fT").querySelector("button"),
          $("fR").querySelector("button"),
        ];
      }
      function resetLoginBtns() {
        loginBtns().forEach(function (e) {
          setBusy(e, !1);
        });
      }
      function clearLastUid() {
        try {
          (localStorage.removeItem("ss_last_uid"),
            localStorage.removeItem("ss_sauth"));
        } catch (e) {}
      }
      function clearSessionCache() {
        try {
          localStorage.removeItem("ss_cache___T__");
          me && localStorage.removeItem("ss_cache_" + me._id);
        } catch (e) {}
      }
      // Older versions kept a reusable password here. Remove it on every
      // launch; Firebase Auth's LOCAL persistence is the only login session.
      try {
        localStorage.removeItem("ss_sauth");
      } catch (e) {}
      function setLastUid(e) {
        try {
          localStorage.setItem("ss_last_uid", JSON.stringify(e));
        } catch (e) {}
      }
      (document.addEventListener(
        "touchstart",
        function () {
          holdUi(320);
        },
        { passive: !0 },
      ),
        document.addEventListener(
          "pointerdown",
          function () {
            holdUi(280);
          },
          { passive: !0 },
        ),
        window.addEventListener("DOMContentLoaded", function () {
          var e = $("view");
          e &&
            e.addEventListener(
              "scroll",
              function () {
                holdUi(260);
              },
              { passive: !0 },
            );
        }),
        document.addEventListener("focusout", function () {
          setTimeout(function () {
            pend && !busy() && ((pend = !1), render());
          }, 60);
        }),
        setTimeout(function () {
          document.body.classList.contains("booting") &&
            (tryOfflineRestore() || bootDone());
        }, 3500));
      var _fastBootId = "";
      function tryOfflineRestore(e) {
        try {
          var t = localStorage.getItem("ss_last_uid");
          if (!t) return !1;
          var n = JSON.parse(t);
          if (!n) return !1;
          if ("t" === n.r) {
            var i = loadStateCache("__T__");
            return (
              i &&
                i.S &&
                _CACHE_KEYS.concat(["students"]).forEach(function (e) {
                  i.S[e] && (S[e] = i.S[e]);
                }),
              (_fastBootId = "__T__"),
              (isT = !0),
              (me = { name: "Teacher" }),
              start(),
              bootDone(),
              e || toast("📶 Offline Mode — Teacher session"),
              !0
            );
          }
          if ("s" === n.r && n.id) {
            var a = loadStateCache(n.id);
            if (!a || !a.me) return !1;
            var dl = !(
              a.S &&
              a.S.settings &&
              a.S.settings[0] &&
              !1 === a.S.settings[0].deviceLock
            );
            return !(
              (dl && a.me.deviceId && a.me.deviceId !== getDeviceId()) ||
              ((_fastBootId = n.id),
              (isT = !1),
              ((me = a.me)._id = n.id),
              a.S &&
                _CACHE_KEYS.forEach(function (e) {
                  a.S[e] && (S[e] = a.S[e]);
                }),
              start(),
              bootDone(),
              e || toast("📶 Offline Mode — Saved study data"),
              0)
            );
          }
        } catch (e) {}
        return !1;
      }
      var _deviceIdMemory = "";
      function getDeviceId() {
        if (_deviceIdMemory) return _deviceIdMemory;
        var e = "ss_dev_id",
          t = "";
        try {
          t = localStorage.getItem(e) || "";
        } catch (err) {
          console.warn("Device ID storage is unavailable:", err);
        }
        if (!t) {
          var n = new Uint8Array(8);
          try {
            crypto.getRandomValues(n);
          } catch (err) {
            for (var i = 0; i < 8; i++) n[i] = Math.floor(256 * Math.random());
          }
          t =
            "DEV-" +
            Array.prototype.map
              .call(n, function (e) {
                return ("0" + e.toString(16)).slice(-2);
              })
              .join("")
              .toUpperCase();
          try {
            localStorage.setItem(e, t);
          } catch (err) {
            console.warn("Device ID could not be persisted:", err);
          }
        }
        // Even when storage throws, every check in this app run must use the
        // same ID. Previously each check could generate a new ID and sign out.
        _deviceIdMemory = t;
        return t;
      }
      function deviceLabel() {
        var e = navigator.userAgent || "";
        return (
          (/Android/i.test(e)
            ? "Android"
            : /iPhone|iPad|iPod/i.test(e)
              ? "iOS"
              : /Windows/i.test(e)
                ? "Windows"
                : "Device") +
          " · " +
          (/wv|SSClass/i.test(e)
            ? "App"
            : /Chrome/i.test(e)
              ? "Chrome"
              : /Safari/i.test(e)
                ? "Safari"
                : "Browser")
        );
      }
      document.body.classList.contains("booting") && tryOfflineRestore(!0);
      auth.onAuthStateChanged(function (e) {
        if (!e) {
          // Never sign in with a stored password. A missing persisted session
          // goes to the login form, or to saved study data only while offline.
          if (!1 === navigator.onLine && tryOfflineRestore()) return;
          return (
            stopAll(),
            (me = null),
            (isT = !1),
            ["sid", "spw", "temail", "tpw"].forEach(function (e) {
              $(e).value = "";
            }),
            (function () {
              try {
                var l = JSON.parse(
                  localStorage.getItem("ss_last_uid") || "null",
                );
                l && "s" === l.r && l.id && ($("sid").value = l.id);
              } catch (x) {}
            })(),
            resetLoginBtns(),
            $("ai_fab") && $("ai_fab").classList.add("hide"),
            $("app").classList.add("hide"),
            $("home").classList.remove("hide"),
            fade($("home")),
            applyLang(),
            void bootDone()
          );
        }
        var t = (e.email || "").toLowerCase();
        if (t === TEACHER.toLowerCase()) {
          var n = "__T__" === _fastBootId;
          return (
            (_fastBootId = ""),
            n || stopAll(),
            (isT = !0),
            (me = { name: "Teacher" }),
            setLastUid({ r: "t" }),
            [
              "students",
              "secrets",
              "attempts",
              "pay",
              "ok",
              "dues",
              "settings",
              "usage",
              "activity",
              "results",
              "reminders",
              "attendance",
              "submissions",
              "progress",
              "doubts",
            ].forEach(function (e) {
              listen(e);
            }),
            [
              "live",
              "board",
              "rec",
              "mat",
              "special",
              "tests",
              "notices",
              "hw",
              "formulas",
              "leaderboards",
            ].forEach(function (e) {
              CLASSES.forEach(function (t) {
                listenC(e, t);
              });
            }),
            watchGrading(),
            verifyBanner(e),
            migrateLegacyAiKey(),
            n || start(),
            void bootDone()
          );
        }
        if (!_signingUp) {
          if (!t.endsWith(DOM))
            return (
              clearLastUid(),
              auth.signOut(),
              void msg("Account not found.")
            );
          loadStudentAccount(e, t.split("@")[0].toUpperCase());
        }
      });
      var _cacheTm = null,
        _CACHE_KEYS = [
          "mat",
          "special",
          "notices",
          "hw",
          "formulas",
          "live",
          "rec",
          "tests",
          "settings",
          "dues",
          "pay",
          "ok",
          "attendance",
          "results",
          "leaderboards",
          "progress",
          "reminders",
        ];
      function saveStateCacheNow() {
        var e = isT ? "__T__" : me && me._id;
        if (e)
          try {
            var t = { ts: Date.now(), me: me, S: {} };
            ((isT ? _CACHE_KEYS.concat(["students"]) : _CACHE_KEYS).forEach(
              function (e) {
                S[e] && S[e].length && (t.S[e] = S[e].slice(0, 60));
              },
            ),
              localStorage.setItem("ss_cache_" + e, JSON.stringify(t)));
          } catch (e) {}
      }
      function saveStateCache() {
        var e = isT ? "__T__" : me && me._id;
        e &&
          (clearTimeout(_cacheTm),
          (_cacheTm = setTimeout(
            saveStateCacheNow,
            localStorage.getItem("ss_cache_" + e) ? 2e3 : 400,
          )));
      }
      (document.addEventListener("visibilitychange", function () {
        document.hidden && saveStateCacheNow();
      }),
        window.addEventListener("pagehide", saveStateCacheNow));
      function loadStateCache(e) {
        try {
          var t = localStorage.getItem("ss_cache_" + e);
          return t ? JSON.parse(t) : null;
        } catch (e) {
          return null;
        }
      }
      function attachStuListeners(e) {
        (listenDoc("settings", fs.collection("settings").doc("upi")),
          [
            "live",
            "board",
            "rec",
            "mat",
            "special",
            "tests",
            "notices",
            "hw",
            "formulas",
            "leaderboards",
          ].forEach(function (e) {
            listenC(e, me.cls);
          }),
          [
            "pay",
            "ok",
            "dues",
            "results",
            "attempts",
            "attendance",
            "submissions",
            "progress",
            "usage",
          ].forEach(function (t) {
            listen(t, fs.collection(t).where("sid", "==", e));
          }),
          listen(
            "doubts",
            fs.collection("doubts").where("cls", "==", me.cls).limit(60),
          ));
      }
      function showDeviceLocked(message) {
        // Keep the Firebase session. A device mismatch must block study data,
        // not destroy a valid login during a storage or network problem.
        _fastBootId = "";
        stopAll();
        me = null;
        isT = !1;
        resetLoginBtns();
        $("app").classList.add("hide");
        $("home").classList.remove("hide");
        msg(message);
        bootDone();
      }
      function showStudentSessionError(message) {
        stopAll();
        me = null;
        isT = !1;
        resetLoginBtns();
        $("app").classList.add("hide");
        $("home").classList.remove("hide");
        msg(message);
        bootDone();
      }
      var _loadingStu = "";
      function loadStudentAccount(e, t) {
        // Skip a second load of the same account while the first is running.
        if (_loadingStu === e.uid + "|" + t) return;
        _loadingStu = e.uid + "|" + t;
        setTimeout(function () {
          _loadingStu = "";
        }, 8e3);
        var n = loadStateCache(t);
        var _cdl = !(
          n &&
          n.S &&
          n.S.settings &&
          n.S.settings[0] &&
          !1 === n.S.settings[0].deviceLock
        );
        if (
          n &&
          n.me &&
          (!_cdl || !n.me.deviceId || n.me.deviceId === getDeviceId())
        ) {
          var i = _fastBootId === t;
          return (
            (_fastBootId = ""),
            ((me = n.me)._id = t),
            !i &&
              n.S &&
              _CACHE_KEYS.forEach(function (e) {
                n.S[e] && (S[e] = n.S[e]);
              }),
            setLastUid({ r: "s", id: t }),
            attachStuListeners(t),
            i || start(),
            unsubs.push(
              fs
                .collection("students")
                .doc(t)
                .onSnapshot(
                  function (e) {
                    if (!e.exists)
                      return void showStudentSessionError(
                        "Your student record is temporarily unavailable. Your login is kept; reload the app to retry."
                      );
                    var n = e.data();
                    if (
                      isDevLockOn() &&
                      n.deviceId &&
                      n.deviceId !== getDeviceId()
                    )
                      return showDeviceLocked(
                        "🔒 Device Locked: This ID is active on another device. Contact your teacher to unlock it, then retry.",
                      );
                    (((me = n)._id = t),
                      ($("who").textContent =
                        "Hi, " +
                        me.name +
                        " " +
                        tierBadge(tierOfStu(me)) +
                        " (Class " +
                        me.cls +
                        ")"),
                      saveStateCache(),
                      softRender());
                  },
                  function () {},
                ),
            ),
            syncPush(),
            void bootDone()
          );
        }
        var a = Promise.all([
            fs.collection("students").doc(t).get(),
            S.settings.length
              ? Promise.resolve(null)
              : fs
                  .collection("settings")
                  .doc("upi")
                  .get()
                  .catch(function () {
                    return null;
                  }),
          ]),
          s = new Promise(function (e, t) {
            setTimeout(function () {
              t(new Error("net-timeout"));
            }, 4500);
          });
        (!1 === navigator.onLine
          ? Promise.reject(new Error("offline"))
          : Promise.race([a, s])
        )
          .then(async function (res) {
            try {
              var n = res[0],
                _sd = res[1];
              if (auth.currentUser && auth.currentUser.uid === e.uid) {
                if (!n.exists)
                  return void showStudentSessionError(
                    "Your student record is temporarily unavailable. Your login is kept; reload the app to retry."
                  );
                _sd &&
                  _sd.exists &&
                  !S.settings.length &&
                  (S.settings = [Object.assign({ _id: "upi" }, _sd.data())]);
                var i = n.data(),
                  a = getDeviceId();
                if (isDevLockOn()) {
                  if (i.deviceId && i.deviceId !== a) {
                    return showDeviceLocked(
                      "🔒 Device Locked: This ID is already active on another device (" +
                        (i.deviceLabel || "another phone") +
                        "). Contact your teacher to unlock it, then retry.",
                    );
                  }
                  if (!i.deviceId) {
                    var o = deviceLabel(),
                      r = Date.now();
                    ((i.deviceId = a),
                      (i.deviceLabel = o),
                      (i.deviceAt = r),
                      fs
                        .collection("students")
                        .doc(t)
                        .update({ deviceId: a, deviceLabel: o, deviceAt: r })
                        .catch(function () {}));
                  }
                }
                (stopAll(),
                  ((me = i)._id = t),
                  (isT = !1),
                  attachStuListeners(t),
                  setLastUid({ r: "s", id: t }),
                  saveStateCache(),
                  start(),
                  unsubs.push(
                    fs
                      .collection("students")
                      .doc(t)
                      .onSnapshot(
                        function (e) {
                          if (e.exists) {
                            var n = e.data();
                            if (
                              isDevLockOn() &&
                              n.deviceId &&
                              n.deviceId !== getDeviceId()
                            )
                              return showDeviceLocked(
                                "🔒 Device Locked: This ID is active on another device. Contact your teacher to unlock it, then retry.",
                              );
                            (((me = n)._id = t),
                              ($("who").textContent =
                                "Hi, " +
                                me.name +
                                " " +
                                tierBadge(tierOfStu(me)) +
                                " (Class " +
                                me.cls +
                                ")"),
                              softRender());
                          }
                        },
                        function () {},
                      ),
                  ),
                  syncPush(),
                  bootDone());
              } else resetLoginBtns();
            } catch (err) {
              (resetLoginBtns(),
                bootFail("Could not load your account. Please try again."));
            }
          })
          .catch(function (n) {
            if (auth.currentUser && auth.currentUser.uid === e.uid) {
              if (n && "permission-denied" === n.code)
                return void showStudentSessionError(
                  "Your account access could not be checked. Your login is kept; reload the app to retry."
                );
              var i = loadStateCache(t);
              if (i && i.me) {
                var a = getDeviceId(),
                  _odl = !(
                    i.S &&
                    i.S.settings &&
                    i.S.settings[0] &&
                    !1 === i.S.settings[0].deviceLock
                  );
                if (_odl && i.me.deviceId && i.me.deviceId !== a) {
                  return showDeviceLocked(
                    "🔒 Device Locked: This ID is already active on another device. Contact your teacher to unlock it, then retry.",
                  );
                }
                return (
                  ((me = i.me)._id = t),
                  i.S &&
                    _CACHE_KEYS.forEach(function (e) {
                      i.S[e] && (S[e] = i.S[e]);
                    }),
                  attachStuListeners(t),
                  setLastUid({ r: "s", id: t }),
                  start(),
                  unsubs.push(
                    fs
                      .collection("students")
                      .doc(t)
                      .onSnapshot(
                        function (e) {
                          if (e.exists) {
                            var n = e.data();
                            if (
                              isDevLockOn() &&
                              n.deviceId &&
                              n.deviceId !== getDeviceId()
                            )
                              return showDeviceLocked(
                                "🔒 Device Locked: This ID is active on another device. Contact your teacher to unlock it, then retry.",
                              );
                            (((me = n)._id = t),
                              ($("who").textContent =
                                "Hi, " +
                                me.name +
                                " " +
                                tierBadge(tierOfStu(me)) +
                                " (Class " +
                                me.cls +
                                ")"),
                              saveStateCache(),
                              softRender());
                          }
                        },
                        function () {},
                      ),
                  ),
                  bootDone(),
                  void toast(
                    !1 === navigator.onLine
                      ? "📶 Offline Mode — Loaded saved study data"
                      : "⚠️ Slow network — Loaded cached data, syncing...",
                  )
                );
              }
              // A slow network is not proof that the login is invalid. Keep
              // the Firebase session so Retry can continue without signing out.
              bootFail(
                "Could not load your account. Check your internet and try again.",
              );
            }
          });
      }
      var _burstUntil = 0;
      function start() {
        _burstUntil = Date.now() + 1500;
        resetLoginBtns();
        var e = document.querySelector(".hero .logo");
        (e && ($("barlogo").src = e.src),
          $("home").classList.add("hide"),
          $("app").classList.remove("hide"),
          ($("who").textContent = isT
            ? "Teacher Panel"
            : "Hi, " +
              me.name +
              " " +
              tierBadge(tierOfStu(me)) +
              " (Class " +
              me.cls +
              ")"),
          ($("tabs").innerHTML = [
            ["home", "Home", "🏠"],
            ["live", "Live", "🔴"],
            ["mat", "Material", "📚"],
            ["fee", "Fees", "💰"],
          ]
            .map(function (e) {
              return (
                '<button data-t="' +
                e[0] +
                '" onclick="go(\'' +
                e[0] +
                '\')"><span class="tni">' +
                e[2] +
                "</span><span>" +
                e[1] +
                "</span></button>"
              );
            })
            .join("")),
          renderDrawer(),
          $("notifbtn") && $("notifbtn").classList.toggle("hide", !isT),
          $("ai_fab") && $("ai_fab").classList.toggle("hide", !isAiOn()),
          go("home"),
          applyLang(),
          updateNet(),
          updateNotifBadge(),
          isT || trackStart());
      }
      function logout() {
        (clearSessionCache(), clearLastUid(), auth.signOut());
      }
      var _inPop = !1;
      function pushNav() {
        if (!_inPop)
          try {
            history.pushState({ ss: 1 }, "");
          } catch (e) {}
      }
      function go(e, t) {
        if ((e === tab || t || pushNav(), e !== tab && navigator.vibrate))
          try {
            navigator.vibrate(8);
          } catch (e) {}
        ((payOpen = !1),
          (idCardOpen = !1),
          (subPage = ""),
          "mat" === e && (matKind = null),
          "stu" === e && "stu" === tab && (selStu = null),
          "fee" === e && "fee" === tab && (remOpen = !1),
          e !== tab && $("view") && ($("view").scrollTop = 0),
          (tab = e),
          $("view").classList.add("anim"),
          setTimeout(function () {
            $("view").classList.remove("anim");
          }, 125),
          Array.prototype.forEach.call($("tabs").children, function (t) {
            (t.classList.toggle("on", t.dataset.t === e),
              t.dataset.t === e &&
                t.scrollIntoView &&
                t.scrollIntoView({ inline: "center", block: "nearest" }));
          }),
          render());
      }
      function mine(e) {
        return isT
          ? e
          : e.filter(function (e) {
              return e.cls === me.cls;
            });
      }
      function sorted(e, t, n) {
        return e.slice().sort(function (e, i) {
          return n * String(e[t] || "").localeCompare(String(i[t] || ""));
        });
      }
      async function del(e, t) {
        (await uiConfirm("Delete this item?")) &&
          fs.collection(e).doc(t).delete();
      }
      function delWorkerUrl() {
        return (cfg().delWorker || DEL_WORKER || "").trim();
      }
      function copyCldName(e) {
        var t = e.replace(/\.[^.]+$/, "");
        navigator.clipboard
          ? navigator.clipboard
              .writeText(t)
              .then(function () {
                toast("Copied filename: " + t);
              })
              .catch(function () {})
          : toast(t);
      }
      async function clearCldLog(e) {
        try {
          await fs.collection("reminders").doc(e).delete();
        } catch (e) {}
      }
      async function saveDelWorker() {
        var e = $("del_wk") ? $("del_wk").value.trim() : "";
        if (!e || /^https:\/\//i.test(e))
          try {
            (await fs
              .collection("settings")
              .doc("upi")
              .set({ delWorker: e }, { merge: !0 }),
              alert(
                e
                  ? "Cloudinary auto-delete enabled ✓"
                  : "Auto-delete turned off",
              ));
          } catch (e) {
            alert("Could not save");
          }
        else alert("URL must start with https://");
      }
      async function delC(e, t, n) {
        if (await uiConfirm("Delete this item?")) {
          var i = (S[e] || []).find(function (e) {
            return e._id === t;
          });
          if (
            (await fs
              .collection("classes")
              .doc(n)
              .collection(e)
              .doc(t)
              .delete(),
            i && i.link && /res\.cloudinary\.com/.test(i.link))
          ) {
            var a = String(i.link.split("/").pop() || "").split("?")[0];
            fs.collection("reminders")
              .add({
                type: "cld_del",
                title: i.title || a,
                file: a,
                bytes: i.bytes || 0,
                url: i.link,
                ts: Date.now(),
              })
              .catch(function () {});
            var s = delWorkerUrl();
            if (s && auth.currentUser)
              try {
                var o = await auth.currentUser.getIdToken();
                fetch(s, {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + o,
                  },
                  body: JSON.stringify({ url: i.link }),
                }).catch(function () {});
              } catch (e) {}
          }
        }
      }
      function delBtn(e, t) {
        return isT
          ? '<button class="s" onclick="delC(\'' +
              e +
              "','" +
              t._id +
              "','" +
              t.cls +
              "')\">✕</button>"
          : "";
      }
      function clsSel(e) {
        return (
          '<select id="f_cls">' +
          (e ? '<option value="ALL">All Classes</option>' : "") +
          CLASSES.map(function (e) {
            return "<option>" + e + "</option>";
          }).join("") +
          "</select>"
        );
      }
      function form(e, t, n, i) {
        return (
          '<details class="c"><summary><b>' +
          e +
          "</b></summary>" +
          t
            .map(function (e) {
              return (
                '<input id="f_' +
                e[0] +
                '" type="' +
                (e[2] || "text") +
                '" placeholder="' +
                e[1] +
                '" value="' +
                qa(e[3] || "") +
                '">'
              );
            })
            .join("") +
          clsSel() +
          (i || "") +
          "<button onclick=\"add('" +
          n +
          "','" +
          t
            .map(function (e) {
              return e[0];
            })
            .join(",") +
          "')\">Add</button></details>"
        );
      }
      function newPw() {
        var e,
          t = S.students.map(function (e) {
            return String(e.pw || e.ph || "");
          });
        do {
          e = String(
            1e5 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9e5),
          );
        } while (t.indexOf(e) > -1);
        return e;
      }
      function uploadFile(e, t, p) {
        return new Promise(function (n, i) {
          if (/^PASTE/.test(CLOUD) || /^PASTE/.test(PRESET))
            i(
              new Error(
                "File upload is not set up yet (Cloudinary name or preset missing).",
              ),
            );
          else {
            var a = /^video\//.test(e.type);
            if (a && e.size > 104857600)
              i(new Error("Video is bigger than 100 MB."));
            else if (!a && e.size > 10485760)
              i(new Error("PDF and images can be up to 10 MB."));
            else {
              var s = new FormData();
              (s.append("file", e, t || e.name || "upload.webm"),
                s.append("upload_preset", PRESET));
              var o = new XMLHttpRequest();
              (o.open(
                "POST",
                "https://api.cloudinary.com/v1_1/" + CLOUD + "/auto/upload",
              ),
                (o.upload.onprogress = function (e) {
                  e.lengthComputable &&
                    $(p || "f_prog") &&
                    ($(p || "f_prog").textContent =
                      "Uploading " +
                      Math.round((e.loaded / e.total) * 100) +
                      "% ... please wait");
                }),
                (o.onload = function () {
                  try {
                    var e = JSON.parse(o.responseText);
                    o.status < 300 && e.secure_url
                      ? n(e.secure_url)
                      : i(
                          new Error(
                            (e.error && e.error.message) || "Upload error",
                          ),
                        );
                  } catch (e) {
                    i(e);
                  }
                }),
                (o.onerror = function () {
                  i(new Error("No internet connection"));
                }),
                o.send(s));
            }
          }
        });
      }
      async function add(e, t) {
        var n = { cls: $("f_cls").value, ts: Date.now() };
        t = t.split(",");
        for (
          var i = $("f_file") ? $("f_file").files[0] : null, a = 0;
          a < t.length;
          a++
        )
          if (
            ((n[t[a]] = $("f_" + t[a]).value.trim()),
            !(n[t[a]] || ("link" === t[a] && i)))
          )
            return void alert("Fill all fields");
        if (i)
          try {
            ((n.link = await uploadFile(i)),
              (n.file = i.name),
              (n.bytes = i.size || 0),
              $("f_prog") && ($("f_prog").textContent = "Uploaded"));
          } catch (e) {
            return (
              $("f_prog") && ($("f_prog").textContent = ""),
              void alert("Upload failed: " + (e.message || e))
            );
          }
        if (
          ($("f_type") && (n.type = $("f_type").value),
          $("f_tier") && (n.tier = $("f_tier").value),
          $("f_sub") && (n.sub = $("f_sub").value),
          !n.link || /^https?:\/\//i.test(n.link))
        )
          try {
            if ("students" === e) {
              if (!auth.currentUser || !auth.currentUser.emailVerified)
                return void alert(
                  "Your teacher email is not verified. Verify it and log in again.",
                );
              var s = (n.name.split(/\s+/)[0] || "")
                  .toUpperCase()
                  .replace(/[^A-Z0-9]/g, ""),
                o = String(n.byear).trim(),
                r = String(n.ph).replace(/\D/g, "");
              if (!s)
                return void alert(
                  "Write the name in English letters (A-Z) so an ID can be made.",
                );
              if (!/^(19|20)\d{2}$/.test(o))
                return void alert("Enter a 4 digit birth year, like 2008");
              if (r.length < 10)
                return void alert("Enter a 10 digit phone number");
              r = r.slice(-10);
              for (
                var l = newPw(),
                  c =
                    firebase.apps.find(function (e) {
                      return "sec" === e.name;
                    }) || firebase.initializeApp(CFG, "sec"),
                  d = s + o,
                  u = d,
                  p = 1,
                  m = !1;
                !m && p < 20;
              ) {
                if (
                  !S.students.some(function (e) {
                    return e._id === u;
                  })
                )
                  try {
                    (await c
                      .auth()
                      .createUserWithEmailAndPassword(u.toLowerCase() + DOM, l),
                      await c.auth().signOut(),
                      (m = !0));
                    break;
                  } catch (e) {
                    if ("auth/email-already-in-use" !== e.code) throw e;
                  }
                (p++, (u = d + p));
              }
              if (!m) return void alert("Could not make a free ID. Try again.");
              (await fs
                .collection("students")
                .doc(u)
                .set({
                  name: n.name,
                  cls: n.cls,
                  ts: n.ts,
                  fee: +n.fee || 0,
                  tier: "plus",
                  ph: r,
                  wa: "91" + r,
                  byear: o,
                }),
                await fs.collection("secrets").doc(u).set({ pw: l }),
                alert(
                  "Student added.\nID: " +
                    u +
                    "\nPassword: " +
                    l +
                    "\n\nTap Send login on the student card to send it.",
                ));
            } else if ("ALL" === n.cls) {
              var f = fs.batch();
              (CLASSES.forEach(function (t) {
                var i = Object.assign({}, n, { cls: t });
                f.set(
                  fs
                    .collection("classes")
                    .doc(t)
                    .collection(e)
                    .doc("d" + n.ts),
                  i,
                );
              }),
                await f.commit());
            } else
              await fs
                .collection("classes")
                .doc(n.cls)
                .collection(e)
                .doc("d" + n.ts)
                .set(n);
          } catch (e) {
            alert("Could not save: " + (e.message || e));
          }
        else alert("Link must start with https://");
      }
      async function pickContact() {
        if ("contacts" in navigator && navigator.contacts.select)
          try {
            var e = await navigator.contacts.select(["name", "tel"], {
              multiple: !1,
            });
            if (!e || !e.length) return;
            var t = e[0];
            (t.name && t.name[0] && ($("f_name").value = t.name[0]),
              t.tel &&
                t.tel[0] &&
                ($("f_ph").value = String(t.tel[0])
                  .replace(/\D/g, "")
                  .slice(-10)));
          } catch (e) {
            "AbortError" !== e.name &&
              alert("Could not read the contact: " + (e.message || e));
          }
        else
          alert(
            "Contact picker is not available on this phone or browser (it works in Android Chrome). Please type the name and number.",
          );
      }
      function receiptOf(e) {
        var t = sidOf(e),
          n = isT
            ? S.students.find(function (e) {
                return e._id === t;
              })
            : me,
          i = S.ok.find(function (t) {
            return t._id === e;
          }),
          a = n
            ? items(n).find(function (t) {
                return t.k === e;
              })
            : null;
        if (!a && 0 === e.indexOf("elite_")) {
          var s = e.split("_")[2] || "";
          a = {
            k: e,
            t: mName(s) + " Elite Membership",
            a: i && null != i.amt ? +i.amt : eliteFeeAmt(),
          };
        }
        if (n && a && i) {
          var o =
              "SS-" +
              e.replace(/[^A-Za-z0-9]+/g, "-").toUpperCase() +
              "-" +
              String(i.ts).slice(-5),
            r = new Date(i.ts).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            l = cfg().name || "SS Class";
          (openViewerShell("Receipt · " + o),
            ($("vstage").innerHTML =
              '<canvas id="rcpt-cv" width="840" height="980" style="max-width:440px;border-radius:18px"></canvas><div class="t-two" style="width:100%;max-width:440px;margin-top:4px"><button onclick="dlReceipt(\'' +
              qa(o) +
              '\')">Download (PNG)</button><button class="s" onclick="shareReceipt(\'' +
              qa(o) +
              "')\">Share</button></div>"),
            setTimeout(function () {
              var e = $("rcpt-cv");
              if (e) {
                var t = e.getContext("2d"),
                  i = e.width,
                  s = e.height;
                ((t.fillStyle = "#fffdf8"),
                  t.fillRect(0, 0, i, s),
                  (t.strokeStyle = "#d9c9a3"),
                  (t.lineWidth = 4),
                  t.strokeRect(18, 18, i - 36, s - 36),
                  (t.fillStyle = "#1f2a44"),
                  t.fillRect(18, 18, i - 36, 154),
                  (t.fillStyle = "#d8b872"),
                  t.fillRect(18, 168, i - 36, 6));
                var c = document.querySelector(".hero .logo");
                if (c && c.complete)
                  try {
                    t.drawImage(c, i - 148, 40, 100, 100);
                  } catch (e) {}
                ((t.fillStyle = "#fbf7ee"),
                  (t.font = "bold 34px Fraunces, Georgia, serif"),
                  t.fillText("PAYMENT RECEIPT", 54, 84),
                  (t.fillStyle = "#2e7d52"),
                  t.beginPath(),
                  t.roundRect(54, 104, 110, 38, 19),
                  t.fill(),
                  (t.fillStyle = "#ffffff"),
                  (t.font = "bold 20px Manrope, sans-serif"),
                  t.fillText("PAID", 84, 130));
                var d = [
                    ["Receipt No.", o],
                    ["Date", r],
                    ["Student", n.name],
                    ["Student ID", n._id],
                    ["Class", n.cls],
                    ["Payment For", a.t],
                  ],
                  u = 250;
                (d.forEach(function (e) {
                  ((t.fillStyle = "#666b75"),
                    (t.font = "600 23px Manrope, sans-serif"),
                    t.fillText(e[0], 54, u),
                    (t.fillStyle = "#1f2430"),
                    (t.font = "bold 24px Manrope, sans-serif"),
                    (t.textAlign = "right"),
                    t.fillText(String(e[1]), i - 54, u),
                    (t.textAlign = "left"),
                    (t.strokeStyle = "#eadfc4"),
                    (t.lineWidth = 2),
                    t.beginPath(),
                    t.moveTo(54, u + 24),
                    t.lineTo(i - 54, u + 24),
                    t.stroke(),
                    (u += 84));
                }),
                  (t.fillStyle = "#f7f3ea"),
                  t.fillRect(44, u + 6, i - 88, 92),
                  (t.fillStyle = "#7a5a1f"),
                  (t.font = "bold 28px Fraunces, Georgia, serif"),
                  t.fillText("Amount Paid", 64, u + 62),
                  (t.textAlign = "right"),
                  (t.font = "bold 34px Fraunces, Georgia, serif"),
                  t.fillText("Rs " + inr(a.a), i - 64, u + 64),
                  (t.textAlign = "center"),
                  (t.fillStyle = "#666b75"),
                  (t.font = "500 20px Manrope, sans-serif"),
                  t.fillText("Received by " + l, i / 2, s - 96),
                  t.fillText(
                    "This is a computer generated receipt.",
                    i / 2,
                    s - 62,
                  ));
              }
            }, 20));
        } else alert("Receipt not found");
      }
      function dlReceipt(e) {
        var t = $("rcpt-cv");
        if (t) {
          var n = document.createElement("a");
          ((n.download = e + ".png"),
            (n.href = t.toDataURL("image/png")),
            n.click());
        }
      }
      function shareReceipt(e) {
        var t = $("rcpt-cv");
        t &&
          (navigator.share
            ? t.toBlob(function (t) {
                if (t) {
                  var n = new File([t], e + ".png", { type: "image/png" });
                  navigator
                    .share({ title: "Payment Receipt " + e, files: [n] })
                    .catch(function () {
                      dlReceipt(e);
                    });
                } else dlReceipt(e);
              })
            : dlReceipt(e));
      }
      function upiLinks(e, t) {
        var n =
          "pa=" +
          encodeURIComponent(upiId()) +
          "&pn=" +
          encodeURIComponent(upiName() || "Teacher") +
          "&am=" +
          encodeURIComponent(e) +
          "&cu=INR&tn=" +
          encodeURIComponent(t);
        return (
          '<div class="upi-grid"><a href="upi://pay?' +
          n +
          '"><button style="width:100%">Any UPI app</button></a><a href="phonepe://pay?' +
          n +
          '"><button class="s" style="width:100%">PhonePe</button></a><a href="tez://upi/pay?' +
          n +
          '"><button class="s" style="width:100%">Google Pay</button></a><a href="upi://pay?' +
          n +
          '"><button class="s" style="width:100%">Amazon Pay / BHIM / others</button></a></div>' +
          upiQr(e)
        );
      }
      function onPaySs(e, t) {
        var n = $("pay_btn_" + e),
          i = !!(t && t.files && t.files[0]);
        n && (n.disabled = !i);
      }
      function openSs(e, t) {
        e && "#" !== e
          ? (openViewerShell("Payment SS · " + (t || "Student")),
            ($("vstage").innerHTML =
              '<img src="' +
              qa(e) +
              '" style="max-width:100%;border-radius:14px;box-shadow:0 8px 24px -10px rgba(0,0,0,.4)">'))
          : alert("Screenshot not available");
      }
      function isAppDiscOn() {
        return !!cfg().appDisc;
      }
      function isPremLockOn() {
        return !1 !== cfg().premLock;
      }
      function isDevLockOn() {
        return !1 !== cfg().deviceLock;
      }
      function isEliteOn() {
        return !1 !== cfg().eliteOn;
      }
      function isAiOn() {
        return !1 !== cfg().aiOn;
      }
      function eliteFeeAmt() {
        return Math.max(0, +(cfg().eliteFee || 0));
      }
      function hasElitePaid(e) {
        return !(!e || !e._id || !okRec("elite_" + e._id + "_" + curM()));
      }
      function tierOfStu(e) {
        return e
          ? "free" === e.tier
            ? "free"
            : isEliteOn() && hasElitePaid(e)
              ? "elite"
              : dueOf(e) <= 0
                ? "premium"
                : "plus"
          : "free";
      }
      function tierBadge(e) {
        return "elite" === e
          ? "🎖️"
          : "premium" === e
            ? "🏅"
            : "plus" === e
              ? "🥈"
              : "🥉";
      }
      function tierName(e) {
        return "elite" === e
          ? "Elite"
          : "premium" === e
            ? "Premium"
            : "plus" === e
              ? "Plus"
              : "Free";
      }
      function tierChip(e) {
        return (
          '<span class="t-chip ' +
          ("elite" === e
            ? "elite"
            : "premium" === e
              ? "prem"
              : "plus" === e
                ? "plus"
                : "free") +
          '">' +
          tierBadge(e) +
          " " +
          tierName(e) +
          "</span>"
        );
      }
      function tierRank(e) {
        return "elite" === e ? 3 : "premium" === e ? 2 : "plus" === e ? 1 : 0;
      }
      function normTier(e) {
        return "plus" === e || "premium" === e || "elite" === e ? e : "free";
      }
      function canAccessTier(e, t) {
        if (isT) return !0;
        if (t && t.blocked) return !1;
        var n = normTier(e);
        if ("elite" === n && !isEliteOn()) return !1;
        var i = tierOfStu(t);
        return (
          (!isPremLockOn() && "plus" === i && "premium" === n) ||
          tierRank(i) >= tierRank(n)
        );
      }
      async function togglePremLock() {
        try {
          await fs
            .collection("settings")
            .doc("upi")
            .set({ premLock: !isPremLockOn() }, { merge: !0 });
        } catch (e) {
          alert("Could not update switch");
        }
      }
      async function toggleDevLock() {
        try {
          await fs
            .collection("settings")
            .doc("upi")
            .set({ deviceLock: !isDevLockOn() }, { merge: !0 });
        } catch (e) {
          alert("Could not update Device Lock switch");
        }
      }
      async function toggleEliteOn() {
        try {
          await fs
            .collection("settings")
            .doc("upi")
            .set({ eliteOn: !isEliteOn() }, { merge: !0 });
        } catch (e) {
          alert("Could not update Elite switch");
        }
      }
      async function toggleAiOn() {
        try {
          await fs
            .collection("settings")
            .doc("upi")
            .set({ aiOn: !isAiOn() }, { merge: !0 });
        } catch (e) {
          alert("Could not update AI switch");
        }
      }
      async function saveEliteFee() {
        var e = +($("el_fee") ? $("el_fee").value : 0);
        if (e >= 0)
          try {
            (await fs
              .collection("settings")
              .doc("upi")
              .set({ eliteFee: e }, { merge: !0 }),
              alert("Elite fee updated to ₹" + inr(e) + "/month"));
          } catch (e) {
            alert("Could not save Elite fee");
          }
        else alert("Enter a valid amount (0 or more)");
      }
      function eliteSwitchCard() {
        if (!isT) return "";
        var e = isEliteOn();
        return (
          '<div class="c row" style="margin-bottom:10px"><div><b>🎖️ Elite Membership</b><br><span class="mu">' +
          (e
            ? "ON · Elite tier &amp; Special Section visible to students"
            : "OFF · Hidden from students (saved items are kept)") +
          '</span></div><button class="' +
          (e ? "" : "s") +
          '" onclick="toggleEliteOn()">' +
          (e ? "Turn OFF" : "Turn ON") +
          "</button></div>"
        );
      }
      function premSwitchCard() {
        if (!isT) return "";
        var e = isPremLockOn(),
          t = isEliteOn(),
          d = isDevLockOn();
        return (
          '<details class="c" style="margin:8px 0"><summary><b>🎛️ Access Controls</b><span class="mu">' +
          (e ? "Lock ON" : "Lock OFF") +
          " · " +
          (d ? "DevLock ON" : "DevLock OFF") +
          " · " +
          (t ? "Elite ON" : "Elite OFF") +
          '</span></summary><div style="margin-top:10px;display:flex;flex-direction:column;gap:10px"><div class="row" style="padding-top:6px;border-top:1px solid var(--line)"><div><b>🔒 Premium Fee Lock</b><br><span class="mu">' +
          (e ? "ON · Fee-cleared only" : "OFF · Open to all coaching") +
          '</span></div><button class="' +
          (e ? "" : "s") +
          '" onclick="togglePremLock()">' +
          (e ? "Turn OFF" : "Turn ON") +
          '</button></div><div class="row" style="padding-top:8px;border-top:1px solid var(--line)"><div><b>📱 Device Lock</b><br><span class="mu">' +
          (d ? "ON · One device per student" : "OFF · Any device allowed") +
          '</span></div><button class="' +
          (d ? "" : "s") +
          '" onclick="toggleDevLock()">' +
          (d ? "Turn OFF" : "Turn ON") +
          '</button></div><div class="row" style="padding-top:8px;border-top:1px solid var(--line)"><div><b>🎖️ Elite Membership</b><br><span class="mu">' +
          (t
            ? "ON · Elite &amp; Special Section visible"
            : "OFF · Hidden (saved safe)") +
          '</span></div><button class="' +
          (t ? "" : "s") +
          '" onclick="toggleEliteOn()">' +
          (t ? "Turn OFF" : "Turn ON") +
          "</button></div></div></details>"
        );
      }
      function appAmt(e) {
        return isAppDiscOn() ? Math.max(0, Math.round(0.98 * e)) : e;
      }
      async function toggleAppDisc() {
        try {
          await fs
            .collection("settings")
            .doc("upi")
            .set({ appDisc: !isAppDiscOn() }, { merge: !0 });
        } catch (e) {
          alert("Could not update discount setting");
        }
      }
      function upiPayBlock(e) {
        var t = remOf(e),
          n = appAmt(t),
          i = t - n;
        return upiId()
          ? '<p class="mu">Amount <b>₹' +
              n +
              "</b> is filled in automatically" +
              (i > 0
                ? ' <span class="t-chip ok">2% App Discount · Save ₹' +
                  i +
                  "</span>"
                : "") +
              ". Tap an app below or scan the QR code.</p>" +
              upiLinks(n, e.t + " " + me._id) +
              '<label class="t-lb" style="margin-top:14px">Upload payment screenshot (required)</label><input type="file" id="pay_ss_' +
              e.k +
              '" accept="image/*" onchange="onPaySs(\'' +
              e.k +
              '\',this)"><button id="pay_btn_' +
              e.k +
              '" disabled style="width:100%;margin-top:8px" onclick="payOne(\'' +
              e.k +
              "')\">I have paid ₹" +
              n +
              "</button>"
          : '<p class="mu">Teacher has not set a UPI ID yet.</p>';
      }
      var payOpen = !1,
        addElitePay = !1;
      function canAddElite() {
        return (
          isEliteOn() &&
          me &&
          "free" !== me.tier &&
          eliteFeeAmt() > 0 &&
          0 === st("elite_" + me._id + "_" + curM(), eliteFeeAmt())
        );
      }
      function toggleAddElite(e) {
        ((addElitePay = !!e), render());
      }
      function toPay() {
        return items(me).filter(function (e) {
          return 0 === st(e.k, e.a) && e.a > 0;
        });
      }
      function openPay() {
        toPay().length
          ? (pushNav(),
            (addElitePay = !1),
            (payOpen = !0),
            render(),
            window.scrollTo(0, 0))
          : go("fee");
      }
      function closePay() {
        ((payOpen = !1), (addElitePay = !1), render(), window.scrollTo(0, 0));
      }
      function payAllView() {
        var e = toPay().sort(function (e, t) {
            return e.sk < t.sk ? -1 : 1;
          }),
          t = sum(e),
          n = sum(
            items(me).filter(function (e) {
              return 1 === st(e.k, e.a);
            }),
          ),
          i = '<button class="t-back" onclick="closePay()">‹ Home</button>';
        if (!e.length)
          return (
            i +
            '<div class="c" style="text-align:center;padding:24px"><b>Nothing to pay</b><p class="mu">' +
            (n > 0
              ? "₹" + inr(n) + " is waiting for the teacher to confirm."
              : "All clear.") +
            "</p></div>"
          );
        var a = canAddElite(),
          s = a && addElitePay ? eliteFeeAmt() : 0,
          o = t + s;
        if (
          ((i +=
            '<div class="c due-card"><div class="mu">Pay now</div><h2>₹' +
            inr(o) +
            '</h2><div class="mu">' +
            e.length +
            " item(s)" +
            (s > 0 ? " + 🎖️ Elite (₹" + inr(s) + ")" : "") +
            (n > 0 ? " · ₹" + inr(n) + " waiting for confirmation" : "") +
            "</div></div>"),
          (i +=
            '<div class="c" style="margin-top:10px">' +
            e
              .map(function (e) {
                return kv(
                  esc(e.t) +
                    (late(e)
                      ? ' <span style="color:var(--bad)">· Overdue</span>'
                      : ""),
                  "<b>₹" + inr(remOf(e)) + "</b>",
                );
              })
              .join("") +
            (s > 0
              ? kv(
                  "🎖️ Elite Membership (" + mName(curM()) + ")",
                  "<b>₹" + inr(s) + "</b>",
                )
              : "") +
            "</div>"),
          a &&
            (i +=
              '<label class="c row" style="margin-top:10px;border-left:4px solid #6b21a8;cursor:pointer;gap:12px;align-items:center"><input type="checkbox" id="add_elite_chk" ' +
              (addElitePay ? "checked" : "") +
              ' onchange="toggleAddElite(this.checked)" style="width:20px;height:20px;flex:none;margin:0"><div style="flex:1"><b>🎖️ Add Elite Membership (+₹' +
              inr(eliteFeeAmt()) +
              '/mo)</b><br><span class="mu">Tick to pay Elite fee together with your Premium dues</span></div></label>'),
          (i += '<div class="t-sech"><span>Pay with UPI</span></div>'),
          !upiId())
        )
          return i + '<p class="mu">Teacher has not set a UPI ID yet.</p>';
        var r = appAmt(o),
          l = o - r;
        return (
          (i +=
            '<div class="c"><p class="mu" style="margin-top:0">Amount <b>₹' +
            inr(r) +
            "</b> is filled in automatically" +
            (l > 0
              ? ' <span class="t-chip ok">2% App Discount · Save ₹' +
                inr(l) +
                "</span>"
              : "") +
            ". Tap an app below or scan the QR code.</p>" +
            upiLinks(r, "SS Class fee " + me._id) +
            '<label class="t-lb" style="margin-top:14px">Upload payment screenshot (required)</label><input type="file" id="pay_ss_ALL" accept="image/*" onchange="onPaySs(\'ALL\',this)"><button id="pay_btn_ALL" disabled style="width:100%;margin-top:10px" onclick="payAll()">I have paid ₹' +
            inr(r) +
            "</button></div>") +
          '<p class="mu" style="text-align:center;margin-top:14px">Receipts and payment history are in the Fees tab.</p><button class="s" style="width:100%" onclick="go(\'fee\')">Open Fees</button>'
        );
      }
      async function payAll() {
        var e = toPay();
        if (e.length) {
          var t = addElitePay && canAddElite() ? eliteFeeAmt() : 0,
            n = appAmt(sum(e) + t),
            i = $("pay_ss_ALL") ? $("pay_ss_ALL").files[0] : null;
          if (i) {
            if (
              await uiConfirm(
                "Submit payment screenshot for ₹" +
                  inr(n) +
                  " (" +
                  e.length +
                  " item(s)" +
                  (t > 0 ? " + Elite" : "") +
                  (isAppDiscOn() ? ", 2% app discount" : "") +
                  ")?",
              )
            ) {
              var a = $("pay_btn_ALL");
              a &&
                ((a.disabled = !0),
                (a.textContent = "Uploading screenshot..."));
              try {
                var s = await uploadFile(i),
                  o = fs.batch(),
                  r = Date.now();
                (e.forEach(function (e) {
                  o.set(fs.collection("pay").doc(e.k), {
                    sid: me._id,
                    name: me.name,
                    ss: s,
                    appDiscount: isAppDiscOn(),
                    ts: r,
                  });
                }),
                  t > 0 &&
                    o.set(
                      fs
                        .collection("pay")
                        .doc("elite_" + me._id + "_" + curM()),
                      {
                        sid: me._id,
                        name: me.name,
                        ss: s,
                        appDiscount: isAppDiscOn(),
                        ts: r,
                      },
                    ),
                  await o.commit(),
                  (payOpen = !1),
                  (addElitePay = !1),
                  render(),
                  window.scrollTo(0, 0),
                  alert("Thanks! Screenshot sent, teacher will confirm."));
              } catch (e) {
                (a &&
                  ((a.disabled = !1),
                  (a.textContent = "I have paid ₹" + inr(n))),
                  alert(
                    "Upload failed: " +
                      (e.message || "Check your internet and try again."),
                  ));
              }
            }
          } else alert("Please upload your payment screenshot first.");
        }
      }
      async function payOne(e) {
        var t = $("pay_ss_" + e) ? $("pay_ss_" + e).files[0] : null;
        if (t) {
          var n = $("pay_btn_" + e),
            i = n ? n.textContent : "";
          n && ((n.disabled = !0), (n.textContent = "Uploading screenshot..."));
          try {
            var a = await uploadFile(t);
            (await fs.collection("pay").doc(e).set({
              sid: me._id,
              name: me.name,
              ss: a,
              appDiscount: isAppDiscOn(),
              ts: Date.now(),
            }),
              alert("Thanks! Screenshot sent, teacher will confirm."));
          } catch (e) {
            (n && ((n.disabled = !1), (n.textContent = i)),
              alert("Upload failed: " + (e.message || "Could not save")));
          }
        } else alert("Please upload your payment screenshot first.");
      }
      async function migrateLegacyAiKey() {
        if (!isT) return;
        try {
          var upiRef = fs.collection("settings").doc("upi"),
            privateRef = fs.collection("settings").doc("private"),
            pair = await Promise.all([upiRef.get(), privateRef.get()]),
            upi = pair[0].exists ? pair[0].data() : {},
            privateCfg = pair[1].exists ? pair[1].data() : {};
          if (upi.aiKey && !privateCfg.aiKey)
            await privateRef.set({ aiKey: upi.aiKey }, { merge: true });
          if (upi.aiKey) await upiRef.update({ aiKey: firebase.firestore.FieldValue.delete() });
        } catch (e) {
          console.warn("Legacy AI key migration failed:", (e && e.code) || e);
        }
      }
      function cfg() {
        var e =
          S.settings.find(function (e) {
            return "upi" === e._id;
          }) || {};
        if (isT) {
          var t = S.settings.find(function (e) {
            return "private" === e._id;
          });
          t && (e = Object.assign({}, e, t));
        }
        return e;
      }
      function upiId() {
        return cfg().id || "";
      }
      function upiName() {
        return cfg().name || "Teacher";
      }
      async function saveUpi() {
        var e = $("upi").value.trim(),
          t = $("upin").value.trim();
        if (/^[\w.\-]{2,}@[\w]{2,}$/.test(e))
          try {
            (await fs
              .collection("settings")
              .doc("upi")
              .set({ id: e, name: t || "Teacher" }, { merge: !0 }),
              alert("Saved"));
          } catch (e) {
            alert("Could not save");
          }
        else alert("Enter a valid UPI ID like name@okhdfcbank");
      }
      function upiQr(e) {
        if ("function" != typeof qrcode || !upiId()) return "";
        var t =
            "upi://pay?pa=" +
            encodeURIComponent(upiId()) +
            "&pn=" +
            encodeURIComponent(upiName() || "Teacher") +
            (e ? "&am=" + encodeURIComponent(e) : "") +
            "&cu=INR",
          n = qrcode(0, "M");
        return (
          n.addData(t),
          n.make(),
          '<div style="text-align:center;margin:14px 0 4px"><img alt="UPI QR" src="' +
            n.createDataURL(6, 8) +
            '" style="width:200px;max-width:70%;background:#fff;border-radius:14px;padding:6px"><div class="mu" style="font-size:.82rem;margin-top:6px">Scan to pay: ' +
            esc(upiId()) +
            "</div></div>"
        );
      }
      var _okById = {},
        _actById = {},
        _useById = {};
      function rebuildFastMaps(k) {
        if (k === "ok") {
          _okById = {};
          S.ok.forEach(function (t) {
            _okById[t._id] = t;
          });
        } else if (k === "activity") {
          _actById = {};
          S.activity.forEach(function (t) {
            _actById[t._id] = t;
          });
        } else if (k === "usage") {
          _useById = {};
          S.usage.forEach(function (t) {
            _useById[t._id] = t;
          });
        }
      }
      function okRec(e) {
        return (
          _okById[e] ||
          S.ok.find(function (t) {
            return t._id === e;
          })
        );
      }
      function paidOf(e, t) {
        var n = okRec(e);
        return n ? (null != n.amt ? Math.min(t || n.amt, +n.amt) : t || 0) : 0;
      }
      function hasOk(e, t) {
        var n = okRec(e);
        return !!n && (null == n.amt || (null != t && +n.amt >= t));
      }
      function sidOf(e) {
        if (0 === e.indexOf("elite_")) return e.split("_")[1] || "";
        if (0 === e.indexOf("due_")) {
          var t = S.dues.find(function (t) {
            return "due_" + t._id === e;
          });
          return t ? t.sid : "";
        }
        return e.split("_")[0];
      }
      async function okPay(e) {
        var t = { sid: sidOf(e), ts: Date.now() };
        0 === e.indexOf("elite_") && (t.amt = eliteFeeAmt());
        try {
          await fs.collection("ok").doc(e).set(t);
        } catch (e) {
          alert("Could not confirm");
        }
      }
      async function partialPay(e, t) {
        var n = paidOf(e, t),
          i = Math.max(0, t - n),
          a = await uiPrompt(
            "Enter partial amount received (remaining ₹" + i + "):",
            String(i),
          );
        if (null !== a) {
          var s = Number(a);
          if (s > 0 && !(s > i)) {
            var o = n + s;
            try {
              await fs
                .collection("ok")
                .doc(e)
                .set(
                  o >= t
                    ? { sid: sidOf(e), ts: Date.now() }
                    : { sid: sidOf(e), amt: o, ts: Date.now() },
                );
            } catch (e) {
              alert("Could not save");
            }
          } else alert("Enter an amount between 1 and " + i);
        }
      }
      async function unok(e) {
        try {
          await fs.collection("ok").doc(e).delete();
        } catch (e) {
          alert("Could not undo");
        }
      }
      function inr(e) {
        return Number(e || 0).toLocaleString("en-IN");
      }
      function ym(e) {
        var t = new Date(e);
        return t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2);
      }
      function curM() {
        return ym(Date.now());
      }
      function mName(e) {
        return (
          [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
          ][+e.slice(5) - 1] +
          " " +
          e.slice(0, 4)
        );
      }
      function prevM() {
        var e = new Date();
        return (e.setDate(1), e.setMonth(e.getMonth() - 1), ym(e.getTime()));
      }
      function monthsFrom(e) {
        for (
          var t = [],
            n = +e.slice(0, 4),
            i = +e.slice(5),
            a = curM(),
            s = +a.slice(0, 4),
            o = +a.slice(5);
          n < s || (n === s && i < o);
        )
          (t.push(n + "-" + (i < 10 ? "0" : "") + i),
            ++i > 12 && ((i = 1), n++));
        return t;
      }
      function ended(e) {
        var t = new Date(e.when).getTime();
        return !!t && t + 108e5 < Date.now();
      }
      async function rejectPay(e) {
        if (await uiConfirm("Reject this payment claim?"))
          try {
            await fs.collection("pay").doc(e).delete();
          } catch (e) {
            alert("Could not reject");
          }
      }
      function loginText(e) {
        return (
          "Hello " +
          e.name +
          ", your SS Class 2.0 login.\nID: " +
          e._id +
          "\n" +
          (e.pw
            ? "Password: " + e.pw
            : "Password: the one you set, or ask your teacher") +
          "\nOpen: " +
          location.href.split("#")[0]
        );
      }
      async function addDueFor(e) {
        var t = $("d_title_" + e).value.trim(),
          n = +$("d_amt_" + e).value;
        if (t && n > 0)
          try {
            (await fs
              .collection("dues")
              .doc("x" + Date.now())
              .set({ sid: e, title: t, amt: n, ts: Date.now() }),
              ($("d_title_" + e).value = ""),
              ($("d_amt_" + e).value = ""),
              alert("Due added"));
          } catch (e) {
            alert("Could not save");
          }
        else alert("Write a reason and an amount");
      }
      async function editStu(e) {
        var t = S.students.find(function (t) {
          return t._id === e;
        });
        if (t) {
          var n = function (t) {
              return $("e_" + t + "_" + e).value.trim();
            },
            i = n("name"),
            a = n("id").toUpperCase(),
            s = n("by"),
            o = n("ph").replace(/\D/g, ""),
            r = +n("fee"),
            l = n("cls"),
            c = n("pw"),
            d = String(t.pw || "");
          if (i && r >= 0)
            if (/^[A-Z0-9]{2,20}$/.test(a))
              if (!s || /^(19|20)\d{2}$/.test(s))
                if (o && o.length < 10) alert("Phone must be 10 digits");
                else if ((o && (o = o.slice(-10)), c.length < 6))
                  alert("Password needs at least 6 characters");
                else if (
                  S.students.some(function (t) {
                    return t._id !== e && String(t.pw || t.ph || "") === c;
                  })
                )
                  alert(
                    "Another student already has this password. Use a different one.",
                  );
                else if (
                  a !== e &&
                  S.students.some(function (e) {
                    return e._id === a;
                  })
                )
                  alert("This ID is already used");
                else {
                  var u = a !== e,
                    p = c !== d,
                    m = Math.max(0, +n("disc") || 0),
                    f = n("dnote"),
                    b = {
                      name: i,
                      cls: l,
                      fee: r,
                      tier: r > 0 ? "plus" : t.tier || "plus",
                      discount: m,
                      discNote: f,
                      ph: o,
                      wa: o ? "91" + o : t.wa || "",
                      byear: s,
                      ts: t.ts || Date.now(),
                    },
                    v = { pw: c };
                  try {
                    var h =
                      firebase.apps.find(function (e) {
                        return "sec" === e.name;
                      }) || firebase.initializeApp(CFG, "sec");
                    if (u) {
                      (await h
                        .auth()
                        .createUserWithEmailAndPassword(
                          a.toLowerCase() + DOM,
                          c,
                        ),
                        await h.auth().signOut());
                      try {
                        var g = await h
                          .auth()
                          .signInWithEmailAndPassword(e.toLowerCase() + DOM, d);
                        await g.user.delete();
                      } catch (t) {
                        alert(
                          "Note: the old login " +
                            e +
                            " could not be removed. Delete it in Firebase > Authentication > Users.",
                        );
                      }
                      var y = fs.batch();
                      (y.set(fs.collection("students").doc(a), b),
                        y.delete(fs.collection("students").doc(e)),
                        y.set(fs.collection("secrets").doc(a), v),
                        y.delete(fs.collection("secrets").doc(e)));
                      for (var w = ["pay", "ok"], _ = 0; _ < w.length; _++)
                        (
                          await fs.collection(w[_]).where("sid", "==", e).get()
                        ).docs.forEach(function (t) {
                          var n =
                              0 === t.id.indexOf(e + "_")
                                ? a + t.id.slice(e.length)
                                : t.id,
                            i = t.data();
                          ((i.sid = a),
                            y.set(fs.collection(t.ref.parent.id).doc(n), i),
                            n !== t.id && y.delete(t.ref));
                        });
                      (
                        await fs.collection("dues").where("sid", "==", e).get()
                      ).docs.forEach(function (e) {
                        y.update(e.ref, { sid: a });
                      });
                      var k = await fs.collection("tokens").doc(e).get();
                      if (k.exists) {
                        var T = k.data();
                        ((T.sid = a),
                          y.set(fs.collection("tokens").doc(a), T),
                          y.delete(k.ref));
                      }
                      (
                        await fs.collection("usage").where("sid", "==", e).get()
                      ).docs.forEach(function (t) {
                        var n = t.data();
                        ((n.sid = a),
                          y.set(
                            fs
                              .collection("usage")
                              .doc(a + t.id.slice(e.length)),
                            n,
                          ),
                          y.delete(t.ref));
                      });
                      var C = await fs.collection("activity").doc(e).get();
                      if (C.exists) {
                        var x = C.data();
                        ((x.sid = a),
                          y.set(fs.collection("activity").doc(a), x),
                          y.delete(C.ref));
                      }
                      ((
                        await fs
                          .collection("attempts")
                          .where("sid", "==", e)
                          .get()
                      ).docs.forEach(function (t) {
                        var n = t.data();
                        ((n.sid = a),
                          y.set(
                            fs
                              .collection("attempts")
                              .doc(t.id.slice(0, t.id.length - e.length) + a),
                            n,
                          ),
                          y.delete(t.ref));
                      }),
                        (
                          await fs
                            .collection("results")
                            .where("sid", "==", e)
                            .get()
                        ).docs.forEach(function (t) {
                          var n = t.data();
                          ((n.sid = a),
                            y.set(
                              fs
                                .collection("results")
                                .doc(t.id.slice(0, t.id.length - e.length) + a),
                              n,
                            ),
                            y.delete(t.ref));
                        }),
                        (
                          await fs
                            .collection("reminders")
                            .where("sid", "==", e)
                            .get()
                        ).docs.forEach(function (t) {
                          var n = t.data();
                          n.sid = a;
                          var i =
                            0 === t.id.indexOf(e + "_")
                              ? a + t.id.slice(e.length)
                              : t.id;
                          (y.set(fs.collection("reminders").doc(i), n),
                            y.delete(t.ref));
                        }),
                        (
                          await fs
                            .collection("attendance")
                            .where("sid", "==", e)
                            .get()
                        ).docs.forEach(function (t) {
                          var n = t.data();
                          n.sid = a;
                          var i =
                            t.id.slice(-(e.length + 1)) === "_" + e
                              ? t.id.slice(0, t.id.length - e.length) + a
                              : t.id;
                          (y.set(fs.collection("attendance").doc(i), n),
                            i !== t.id && y.delete(t.ref));
                        }),
                        (
                          await fs
                            .collection("submissions")
                            .where("sid", "==", e)
                            .get()
                        ).docs.forEach(function (t) {
                          var n = t.data();
                          n.sid = a;
                          var i =
                            t.id.slice(-(e.length + 1)) === "_" + e
                              ? t.id.slice(0, t.id.length - e.length) + a
                              : t.id;
                          (y.set(fs.collection("submissions").doc(i), n),
                            i !== t.id && y.delete(t.ref));
                        }),
                        (
                          await fs
                            .collection("progress")
                            .where("sid", "==", e)
                            .get()
                        ).docs.forEach(function (t) {
                          var n = t.data();
                          n.sid = a;
                          var i =
                            0 === t.id.indexOf(e + "_")
                              ? a + t.id.slice(e.length)
                              : t.id;
                          (y.set(fs.collection("progress").doc(i), n),
                            i !== t.id && y.delete(t.ref));
                        }),
                        (
                          await fs
                            .collection("doubts")
                            .where("sid", "==", e)
                            .get()
                        ).docs.forEach(function (e) {
                          y.update(e.ref, { sid: a });
                        }),
                        await y.commit());
                    } else {
                      if (p) {
                        var P = await h
                          .auth()
                          .signInWithEmailAndPassword(e.toLowerCase() + DOM, d);
                        (await P.user.updatePassword(c),
                          await h.auth().signOut());
                      }
                      (await fs.collection("students").doc(e).set(b),
                        await fs.collection("secrets").doc(e).set(v));
                    }
                    (u && (selStu = a),
                      alert(
                        "Saved." +
                          (u ? " New ID: " + a + "." : "") +
                          (u || p
                            ? " Tap Send login to send the new details."
                            : "") +
                          (l !== t.cls
                            ? " The student sees the new class after logging in again."
                            : ""),
                      ));
                  } catch (e) {
                    alert("Could not save: " + (e.message || e));
                  }
                }
              else alert("Birth year must be 4 digits");
            else alert("ID: only A-Z and 0-9");
          else alert("Name and fee are needed");
        }
      }
      async function delStudent(e) {
        var t =
          S.students.find(function (t) {
            return t._id === e;
          }) || {};
        if (
          await uiConfirm(
            "Delete " +
              e +
              " completely? This removes their login and all payment records.",
          )
        ) {
          var n = "";
          try {
            var i =
                firebase.apps.find(function (e) {
                  return "sec" === e.name;
                }) || firebase.initializeApp(CFG, "sec"),
              a = await i
                .auth()
                .signInWithEmailAndPassword(
                  e.toLowerCase() + DOM,
                  String(t.pw || ""),
                );
            await a.user.delete();
          } catch (e) {
            n =
              "\nThe login could not be removed automatically. Delete it in Firebase > Authentication > Users.";
          }
          try {
            for (
              var s = [],
                o = [
                  "pay",
                  "ok",
                  "dues",
                  "usage",
                  "results",
                  "reminders",
                  "attempts",
                  "attendance",
                  "submissions",
                  "progress",
                  "doubts",
                ],
                r = 0;
              r < o.length;
              r++
            )
              (
                await fs.collection(o[r]).where("sid", "==", e).get()
              ).docs.forEach(function (e) {
                s.push(e.ref);
              });
            (s.push(
              fs.collection("tokens").doc(e),
              fs.collection("activity").doc(e),
              fs.collection("students").doc(e),
              fs.collection("secrets").doc(e),
            ),
              await commitDeletes(s),
              (selStu = null),
              alert("Student deleted." + n));
          } catch (e) {
            alert("Could not delete: " + (e.message || e));
          }
        }
      }
      function items(e) {
        var t = ym(e.ts || Date.now()),
          n = [],
          i =
            "free" === e.tier
              ? 0
              : Math.max(0, (+e.fee || 0) - (+e.discount || 0));
        return (
          "free" !== e.tier &&
            monthsFrom(t).forEach(function (t) {
              n.push({
                k: e._id + "_" + t,
                t: mName(t) + " fee",
                a: i,
                mo: !0,
                m: t,
                sk: t,
              });
            }),
          S.dues
            .filter(function (t) {
              return t.sid === e._id;
            })
            .forEach(function (e) {
              n.push({
                k: "due_" + e._id,
                t: e.title,
                a: +e.amt || 0,
                id: e._id,
                sk: ym(e.ts || Date.now()) + "-z",
              });
            }),
          n
        );
      }
      function remOf(e) {
        return Math.max(0, e.a - paidOf(e.k, e.a));
      }
      function st(e, t) {
        var n = okRec(e);
        return n && (null == n.amt || (null != t && +n.amt >= t))
          ? 2
          : S.pay.some(function (t) {
                return t._id === e;
              })
            ? 1
            : 0;
      }
      function sum(e) {
        return e.reduce(function (e, t) {
          return e + remOf(t);
        }, 0);
      }
      function late(e) {
        return e.mo && e.m < prevM();
      }
      function badge(e) {
        var t = st(e.k, e.a),
          n = paidOf(e.k, e.a);
        if (2 === t) return "✅ Paid";
        if (1 === t) return "🕒 Waiting for confirmation";
        var i = late(e) ? "🔴 Overdue" : "⏳ Due";
        return n > 0
          ? i + " · ₹" + inr(n) + " paid (₹" + inr(remOf(e)) + " left)"
          : i;
      }
      function feeView() {
        var e = "";
        if (!isT) {
          var t = items(me).sort(function (e, t) {
              var n = st(e.k, e.a) < 2,
                r = st(t.k, t.a) < 2;
              return n !== r
                ? n
                  ? -1
                  : 1
                : n
                  ? e.sk < t.sk
                    ? -1
                    : 1
                  : e.sk < t.sk
                    ? 1
                    : -1;
            }),
            n = t.filter(function (e) {
              return st(e.k, e.a) < 2;
            }),
            i = sum(n);
          if (
            (sum(
              t.filter(function (e) {
                return 0 === st(e.k, e.a);
              }),
            ),
            (e +=
              '<div class="c due-card"><div class="mu">Total due</div><h2>₹' +
              inr(i) +
              '</h2><div class="mu">' +
              (n.length ? n.length + " pending item(s)" : "✅ All clear") +
              (me.discount > 0
                ? " · 🏷️ ₹" +
                  inr(me.discount) +
                  "/mo discount" +
                  (me.discNote ? " (" + esc(me.discNote) + ")" : "")
                : "") +
              "</div></div>"),
            t.forEach(function (t) {
              e +=
                '<div class="c row" style="margin-top:8px"><div><b>' +
                esc(t.t) +
                '</b><br><span class="mu">' +
                badge(t) +
                "</span></div><span><b>₹" +
                t.a +
                "</b>" +
                (2 === st(t.k, t.a)
                  ? ' <button class="s" onclick="receiptOf(\'' +
                    t.k +
                    "')\">Receipt</button>"
                  : "") +
                "</span></div>";
            }),
            (e += t
              .filter(function (e) {
                return 0 === st(e.k, e.a) && e.a > 0;
              })
              .map(function (e) {
                return (
                  '<details class="c" style="margin-top:8px"><summary><b>Pay ₹' +
                  e.a +
                  " · " +
                  esc(e.t) +
                  "</b></summary>" +
                  upiPayBlock(e) +
                  "</details>"
                );
              })
              .join("")),
            isEliteOn() && "free" !== me.tier)
          ) {
            var a = "elite_" + me._id + "_" + curM(),
              s = eliteFeeAmt(),
              o = st(a, s);
            if (2 === o)
              e +=
                '<div class="c row" style="margin-top:10px;border-left:4px solid #6b21a8"><div><b>🎖️ Elite Membership Active</b><br><span class="mu">' +
                mName(curM()) +
                ' · Special Section unlocked</span></div><button class="s" onclick="receiptOf(\'' +
                a +
                "')\">Receipt</button></div>";
            else if (s > 0) {
              var r = { k: a, t: mName(curM()) + " Elite Membership", a: s },
                l =
                  1 === o
                    ? '<p class="mu" style="margin:8px 0 0">🕒 Waiting for teacher confirmation</p>'
                    : i > 0
                      ? '<p class="mu" style="margin:8px 0">🔒 Clear your regular dues (₹' +
                        inr(i) +
                        ') first, or tick <b>Add Elite</b> while paying your dues.</p><button class="s" onclick="openPay()">Pay Dues + Elite</button>'
                      : '<details style="margin-top:10px"><summary><b>Pay ₹' +
                        inr(s) +
                        " for " +
                        mName(curM()) +
                        "</b></summary>" +
                        upiPayBlock(r) +
                        "</details>";
              e +=
                '<div class="c" style="margin-top:10px;border-left:4px solid #6b21a8"><div class="row"><div><b>🎖️ Upgrade to Elite Membership</b><br><span class="mu">Unlock Elite notes, Mind Maps, Book Library &amp; Formula Sheets</span></div><span class="t-chip elite">₹' +
                inr(s) +
                "/mo</span></div>" +
                l +
                "</div>";
            }
          }
          return e;
        }
        return feeTeacher();
      }
      async function pushToken() {
        var e = await navigator.serviceWorker.ready,
          t = await firebase
            .messaging()
            .getToken({ vapidKey: VAPID, serviceWorkerRegistration: e });
        await fs
          .collection("tokens")
          .doc(me._id)
          .set(
            {
              sid: me._id,
              tokens: firebase.firestore.FieldValue.arrayUnion(t),
              ts: Date.now(),
            },
            { merge: !0 },
          );
      }
      function syncPush() {
        if (
          !isT &&
          "Notification" in window &&
          "granted" === Notification.permission &&
          !/^PASTE/.test(VAPID)
        )
          try {
            firebase.messaging.isSupported() &&
              pushToken().catch(function () {});
          } catch (e) {}
      }
      async function enablePush() {
        try {
          if (/^PASTE/.test(VAPID))
            return void alert(
              "Reminders are not set up yet (VAPID key missing).",
            );
          if (!("Notification" in window) || !firebase.messaging.isSupported())
            return void alert(
              "This browser does not support notifications. On iPhone, install the app first (Share > Add to Home Screen).",
            );
          if ("granted" !== (await Notification.requestPermission()))
            return void alert("Notification permission was not given.");
          (await pushToken(), alert("Due reminders are on."), render());
        } catch (e) {
          alert("Could not turn on reminders: " + (e.message || e));
        }
      }
      function pushCard(e) {
        if (isT) return "";
        var t = sum(
            items(me).filter(function (e) {
              return st(e.k, e.a) < 2;
            }),
          ),
          n = "";
        return (
          t > 0 &&
            !e &&
            (n +=
              '<div class="c" style="border-color:var(--g2);margin-bottom:8px"><b>🔔 You have ₹' +
              t +
              ' due</b><br><span class="mu">Open the Fees tab to pay.</span></div>'),
          "Notification" in window &&
            "default" === Notification.permission &&
            !/^PASTE/.test(VAPID) &&
            (n +=
              '<div class="c" style="margin-bottom:8px"><div class="row"><span class="mu">Get due reminders on your phone</span><button onclick="enablePush()">Turn on</button></div></div>'),
          n
        );
      }
      var selStu = null,
        selTab = "profile",
        stuQ = "",
        stuC = "",
        rptM = curM(),
        tdraft = {
          title: "",
          cls: CLASSES[0],
          dur: 20,
          qs: [],
          nq: "",
          no: ["", "", "", ""],
          na: 0,
        },
        qz = null,
        rv = null,
        qtm = null,
        hb = null,
        recTier = "",
        idCardOpen = !1;
      function initial(e) {
        return esc((e || "?").trim().charAt(0).toUpperCase());
      }
      function stuAv(e) {
        return e && e.photo
          ? '<div class="av" style="padding:0;overflow:hidden"><img src="' +
              qa(safe(e.photo)) +
              '" style="width:100%;height:100%;object-fit:cover"></div>'
          : '<div class="av">' + initial(e ? e.name : "?") + "</div>";
      }
      async function uploadMyPhoto(e) {
        var t = e && e.files && e.files[0];
        if (t && !isT && me)
          if (/^image\//.test(t.type)) {
            toast("Uploading profile photo...");
            try {
              var n = await uploadFile(t);
              (await fs.collection("students").doc(me._id).update({ photo: n }),
                (me.photo = n),
                render(),
                renderDrawer(),
                toast("Profile photo updated! 📷"));
            } catch (e) {
              alert("Upload failed: " + (e.message || ""));
            }
          } else alert("Select an image file");
      }
      function pendItems(e) {
        return items(e).filter(function (e) {
          return st(e.k, e.a) < 2;
        });
      }
      function dueOf(e) {
        return sum(pendItems(e));
      }
      function chipDue(e) {
        return e > 0
          ? '<span class="t-chip due">₹' + inr(e) + " due</span>"
          : '<span class="t-chip ok">Clear</span>';
      }
      function kv(e, t) {
        return (
          '<div class="t-kv"><span>' + e + "</span><span>" + t + "</span></div>"
        );
      }
      function fmtMin(e) {
        return (e = Math.round(e || 0)) < 60
          ? e + " min"
          : Math.floor(e / 60) + "h " + ("0" + (e % 60)).slice(-2) + "m";
      }
      function ago(e) {
        if (!e) return "Never";
        var t = Math.round((Date.now() - e) / 6e4);
        if (t < 1) return "Just now";
        if (t < 60) return t + " min ago";
        var n = Math.round(t / 60);
        if (n < 24) return n + " hour" + (n > 1 ? "s" : "") + " ago";
        var i = Math.round(n / 24);
        return i + " day" + (i > 1 ? "s" : "") + " ago";
      }
      function fdate(e) {
        return e
          ? new Date(e).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "Never";
      }
      function stuRows() {
        var e = stuQ.trim().toLowerCase(),
          t = S.students
            .filter(function (t) {
              return (
                (!stuC || t.cls === stuC) &&
                (!e ||
                  String(t.name || "")
                    .toLowerCase()
                    .indexOf(e) > -1 ||
                  t._id.toLowerCase().indexOf(e) > -1)
              );
            })
            .sort(function (e, t) {
              return String(e.name).localeCompare(String(t.name));
            }),
          n =
            '<div class="t-chips">' +
            [""]
              .concat(CLASSES)
              .map(function (e) {
                return (
                  '<button type="button" class="' +
                  (stuC === e ? "on" : "") +
                  '" onclick="setC(\'' +
                  e +
                  "')\">" +
                  (e || "All") +
                  "</button>"
                );
              })
              .join("") +
            "</div>";
        if (!t.length)
          return (
            n +
            '<p class="mu" style="text-align:center;margin:24px 0">' +
            (S.students.length
              ? "No student matches your search."
              : "No students yet. Add your first student above.") +
            "</p>"
          );
        var i = function (e) {
          var t = tierOfStu(e);
          return (
            '<div class="c srow" onclick="openStu(\'' +
            e._id +
            "')\">" +
            stuAv(e) +
            '<div class="si"><b>' +
            esc(e.name) +
            " " +
            tierBadge(t) +
            '</b><span class="mu">Class ' +
            esc(e.cls) +
            " · " +
            esc(e._id) +
            " · " +
            tierName(t) +
            "</span></div>" +
            (e.blocked
              ? '<span class="t-chip due">🚫 Blocked</span>'
              : "free" === e.tier
                ? '<span class="t-chip free">Free</span>'
                : chipDue(dueOf(e))) +
            '<span class="mu">›</span></div>'
          );
        };
        if (e) return n + t.map(i).join("");
        var a = t.filter(function (e) {
            return "free" !== e.tier;
          }),
          s = t.filter(function (e) {
            return "free" === e.tier;
          }),
          o = n;
        return (
          (o +=
            '<details class="c" style="margin-top:10px"><summary><b>🎓 Coaching Students (' +
            a.length +
            ')</b><span class="mu">Tap to view</span></summary><div style="margin-top:6px">' +
            (a.length
              ? a.map(i).join("")
              : '<p class="mu">No coaching students yet.</p>') +
            "</div></details>"),
          s.length &&
            (o +=
              '<details class="c" style="margin-top:10px"><summary><b>🥉 Free Sign-ups (' +
              s.length +
              ')</b><span class="mu">Tap to view</span></summary><div style="margin-top:6px">' +
              s.map(i).join("") +
              "</div></details>"),
          o
        );
      }
      function renderStuList() {
        var e = $("stulist");
        e && (e.innerHTML = stuRows());
      }
      function setC(e) {
        ((stuC = e), renderStuList());
      }
      function openStu(e, t) {
        (selStu || pushNav(),
          (selStu = e),
          (selTab = t || "profile"),
          "stu" !== tab ? go("stu") : (render(), window.scrollTo(0, 0)));
      }
      function backStu() {
        ((selStu = null), render(), window.scrollTo(0, 0));
      }
      function setSel(e) {
        ((selTab = e), render());
      }
      function stuView() {
        if (selStu) {
          var e = S.students.find(function (e) {
            return e._id === selStu;
          });
          if (e) return stuDetail(e);
          selStu = null;
        }
        var t = form(
          "Add Student",
          [
            ["name", "Student name (English)"],
            ["byear", "Birth year (e.g. 2008)", "number"],
            ["ph", "Phone number (10 digits)", "tel"],
            ["fee", "Monthly fee (Rs)", "number"],
          ],
          "students",
          '<button class="s" type="button" onclick="pickContact()">Pick from phone contacts</button><p class="mu">ID = first name + birth year (e.g. RAHUL2008). Password = a random 6 digit number, made automatically.</p>',
        );
        return (
          (t +=
            '<div class="t-sech"><span>All students (' +
            S.students.length +
            ")</span></div>"),
          (t +=
            '<div class="t-sbox"><input id="stuq" type="search" placeholder="Search by name or ID" value="' +
            qa(stuQ) +
            '" oninput="stuQ=this.value;renderStuList()"></div>') +
            '<div id="stulist">' +
            stuRows() +
            "</div>"
        );
      }
      function stuDetail(e) {
        var t =
            '<button class="t-back" onclick="backStu()">‹ All students</button>',
          n = tierOfStu(e);
        return (
          (t +=
            '<div class="t-head">' +
            stuAv(e) +
            '<div><h2 style="margin:0">' +
            esc(e.name) +
            " " +
            tierBadge(n) +
            '</h2><span class="mu">Class ' +
            esc(e.cls) +
            " · " +
            esc(e._id) +
            " · " +
            tierChip(n) +
            (e.blocked ? ' <span class="t-chip due">🚫 Blocked</span>' : "") +
            "</span></div></div>"),
          (t +=
            '<div class="t-seg"><button class="' +
            ("profile" === selTab ? "on" : "") +
            '" onclick="setSel(\'profile\')">Profile</button><button class="' +
            ("pay" === selTab ? "on" : "") +
            '" onclick="setSel(\'pay\')">Payment status</button></div>') +
            ("pay" === selTab ? payPane(e) : profilePane(e))
        );
      }
      async function unlockDevice(e) {
        if (
          await uiConfirm(
            "Unlock device for " +
              e +
              "? They will be able to log in from a new mobile/device, and it will auto-lock to that new device.",
          )
        )
          try {
            (await fs
              .collection("students")
              .doc(e)
              .update({ deviceId: "", deviceLabel: "", deviceAt: 0 }),
              alert(
                "Device unlocked 🔓 Student can now log in on a new device.",
              ));
          } catch (e) {
            alert("Could not unlock device");
          }
      }
      async function toggleBlock(e, t) {
        if (
          !t ||
          (await uiConfirm(
            "Block " +
              e +
              "? They will not be able to access any classes, videos, or Free/paid materials.",
          ))
        )
          try {
            (await fs.collection("students").doc(e).update({ blocked: !!t }),
              alert(t ? "Student blocked 🚫" : "Student unblocked 🔓"));
          } catch (e) {
            alert("Could not update block status");
          }
      }
      async function activatePlus(e) {
        var t = +($("plus_fee_" + e) ? $("plus_fee_" + e).value : 0);
        if (t >= 0)
          try {
            (await fs
              .collection("students")
              .doc(e)
              .update({ tier: "plus", fee: t, ts: Date.now() }),
              alert("Plus 🥈 membership activated!"));
          } catch (e) {
            alert("Could not activate Plus");
          }
        else alert("Enter a valid monthly fee");
      }
      function profilePane(e) {
        var t = e._id,
          n =
            S.activity.find(function (e) {
              return e._id === t;
            }) || {},
          i =
            S.usage.find(function (e) {
              return e._id === t + "_" + curM();
            }) || {},
          a =
            '<div class="c">' +
            kv("Membership", tierChip(tierOfStu(e))) +
            kv("Student ID", "<b>" + esc(t) + "</b>") +
            kv("Password", "<b>" + esc(e.pw || "-") + "</b>") +
            kv("Birthday", esc(e.dob || e.byear || "-")) +
            kv("Phone", esc(e.ph || "-")) +
            (e.school ? kv("School", esc(e.school)) : "") +
            (e.addr ? kv("Address", esc(e.addr)) : "") +
            kv("Class", esc(e.cls)) +
            kv(
              "Monthly fee",
              "free" === e.tier
                ? "Free account"
                : "₹" +
                    inr(e.fee) +
                    (e.discount > 0
                      ? ' <span class="t-chip ok">🏷️ ₹' +
                        inr(e.discount) +
                        " off" +
                        (e.discNote ? " · " + esc(e.discNote) : "") +
                        "</span>"
                      : ""),
            ) +
            kv("Joined", esc(fdate(e.ts))) +
            "</div>";
        return (
          "free" === e.tier &&
            (a +=
              '<div class="c" style="margin-top:10px;border-left:4px solid #2c5282"><b>Join Coaching (Activate Plus 🥈)</b><p class="mu" style="margin:4px 0 8px">Promote this Free student to an enrolled coaching student. When their fee is clear, they auto-upgrade to Premium 🏅.</p><div class="row" style="gap:8px"><input id="plus_fee_' +
              t +
              '" type="number" placeholder="Monthly fee (Rs)" value="500" style="margin:0;flex:1"><button onclick="activatePlus(\'' +
              t +
              "')\">Activate Plus 🥈</button></div></div>"),
          isDevLockOn() &&
            (a +=
              '<div class="c row" style="margin-top:10px;border-left:4px solid ' +
              (e.deviceId ? "var(--ac)" : "var(--ok)") +
              '"><div><b>' +
              (e.deviceId ? "🔒 Device Locked" : "🔓 Device Unlocked") +
              '</b><br><span class="mu">' +
              (e.deviceId
                ? esc(e.deviceLabel || "Mobile") +
                  (e.deviceAt ? " · " + esc(fdate(e.deviceAt)) : "")
                : "Will auto-lock on next login") +
              "</span></div>" +
              (e.deviceId
                ? '<button class="s" onclick="unlockDevice(\'' +
                  t +
                  "')\">🔓 Unlock</button>"
                : "") +
              "</div>"),
          (a +=
            '<div class="c row" style="margin-top:10px;border-left:4px solid ' +
            (e.blocked ? "var(--ok)" : "var(--bad)") +
            '"><div><b>' +
            (e.blocked ? "🚫 Student is Blocked" : "Block Student Access") +
            '</b><br><span class="mu">' +
            (e.blocked
              ? "Cannot access Free or paid materials"
              : "Block this ID from all classes &amp; Free/paid materials") +
            '</span></div><button class="' +
            (e.blocked ? "s" : "t-danger") +
            '" onclick="toggleBlock(\'' +
            t +
            "'," +
            !e.blocked +
            ')">' +
            (e.blocked ? "🔓 Unblock" : "🚫 Block") +
            "</button></div>"),
          (a +=
            '<div class="t-sech"><span>Send login details</span></div><div class="t-two"><button class="t-wa" onclick="sendTo(\'' +
            t +
            "','login')\">WhatsApp</button><button class=\"s\" onclick=\"sendTo('" +
            t +
            "','login','sms')\">SMS</button></div>"),
          (a +=
            '<div class="t-sech"><span>App activity</span></div><div class="c">' +
            kv(
              "App installed",
              n.installed ? '<b style="color:var(--ok)">Yes</b>' : "No",
            ) +
            kv("Device", esc(n.platform || "-")) +
            kv("Last seen", esc(ago(n.last))) +
            kv("Time this month", esc(fmtMin(i.minutes))) +
            kv("Times opened this month", esc(i.opens || 0)) +
            "</div>"),
          (a +=
            '<details class="c" style="margin-top:14px"><summary><b>Edit profile</b></summary>' +
            [
              ["name", "Name", e.name, "text"],
              ["id", "Student ID", t, "text"],
              ["by", "Birth year", e.byear || "", "number"],
              ["ph", "Phone number", e.ph || "", "tel"],
              ["fee", "Monthly fee (Rs)", e.fee, "number"],
              [
                "disc",
                "Monthly discount / scholarship (Rs)",
                e.discount || 0,
                "number",
              ],
              [
                "dnote",
                "Discount / scholarship note",
                e.discNote || "",
                "text",
              ],
            ]
              .map(function (e) {
                return (
                  '<label class="t-lb">' +
                  e[1] +
                  '</label><input id="e_' +
                  e[0] +
                  "_" +
                  t +
                  '" type="' +
                  e[3] +
                  '" value="' +
                  qa(e[2]) +
                  '">'
                );
              })
              .join("") +
            '<label class="t-lb">Class</label><select id="e_cls_' +
            t +
            '">' +
            CLASSES.map(function (t) {
              return (
                "<option" +
                (t === e.cls ? " selected" : "") +
                ">" +
                t +
                "</option>"
              );
            }).join("") +
            '</select><label class="t-lb">Password</label><input id="e_pw_' +
            t +
            '" value="' +
            qa(e.pw || "") +
            '"><button style="width:100%;margin-top:12px" onclick="editStu(\'' +
            t +
            "')\">Save changes</button></details>") +
            '<button class="s t-danger" style="width:100%;margin-top:14px" onclick="delStudent(\'' +
            t +
            "')\">Delete this student</button>"
        );
      }
      function payPane(e) {
        var t = e._id,
          n = items(e).sort(function (e, t) {
            var n = st(e.k, e.a) < 2,
              r = st(t.k, t.a) < 2;
            return n !== r
              ? n
                ? -1
                : 1
              : n
                ? e.sk < t.sk
                  ? -1
                  : 1
                : e.sk < t.sk
                  ? 1
                  : -1;
          }),
          i = n.filter(function (e) {
            return st(e.k, e.a) < 2;
          }),
          a = n.filter(function (e) {
            return 2 === st(e.k, e.a);
          }),
          s = sum(i),
          o =
            '<div class="c due-card"><div class="mu">Total due</div><h2>₹' +
            inr(s) +
            '</h2><div class="mu">' +
            (i.length ? i.length + " pending item(s)" : "All clear") +
            "</div></div>";
        return (
          s > 0 &&
            (o +=
              '<div class="t-sech"><span>Send reminder</span></div><div class="t-two"><button class="t-wa" onclick="sendTo(\'' +
              t +
              "','due')\">WhatsApp</button><button class=\"s\" onclick=\"sendTo('" +
              t +
              "','due','sms')\">SMS</button></div>"),
          (o += '<div class="t-sech"><span>Dues</span></div>'),
          (o += i.length
            ? i
                .map(function (t) {
                  var n = st(t.k, t.a),
                    i =
                      1 === n
                        ? S.pay.find(function (e) {
                            return e._id === t.k;
                          })
                        : null,
                    a =
                      1 === n
                        ? (i && i.ss
                            ? '<button class="s" onclick="openSs(\'' +
                              qa(safe(i.ss)) +
                              "','" +
                              qa(e.name) +
                              "')\">View SS</button> "
                            : "") +
                          "<button onclick=\"okPay('" +
                          t.k +
                          '\')">Confirm</button> <button class="s" onclick="rejectPay(\'' +
                          t.k +
                          "')\">Reject</button>"
                        : "<button onclick=\"okPay('" +
                          t.k +
                          "')\">Receive ₹" +
                          inr(remOf(t)) +
                          '</button> <button class="s" onclick="partialPay(\'' +
                          t.k +
                          "'," +
                          t.a +
                          ')">Partial</button>',
                    s = t.id
                      ? '<details style="margin-top:10px"><summary class="mu">Edit this due</summary><input id="ed_t_' +
                        t.id +
                        '" value="' +
                        qa(t.t) +
                        '" placeholder="Reason"><input id="ed_a_' +
                        t.id +
                        '" type="number" value="' +
                        qa(t.a) +
                        '" placeholder="Amount"><div class="t-two"><button onclick="saveDue(\'' +
                        t.id +
                        "')\">Save</button><button class=\"s t-danger\" onclick=\"del('dues','" +
                        t.id +
                        "')\">Delete</button></div></details>"
                      : "";
                  return (
                    '<div class="c" style="margin-top:8px"><div class="row"><div><b>' +
                    esc(t.t) +
                    '</b><br><span class="mu">' +
                    badge(t) +
                    "</span></div><b>₹" +
                    inr(t.a) +
                    '</b></div><div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' +
                    a +
                    "</div>" +
                    s +
                    "</div>"
                  );
                })
                .join("")
            : '<p class="mu">Nothing is due.</p>'),
          (o +=
            '<details class="c" style="margin-top:12px"><summary><b>＋ Add due</b></summary><input id="d_title_' +
            t +
            '" placeholder="Reason (e.g. Exam fee)"><input id="d_amt_' +
            t +
            '" type="number" placeholder="Amount (Rs)"><button style="width:100%" onclick="addDueFor(\'' +
            t +
            "')\">Add due</button></details>"),
          (o +=
            '<details class="c" style="margin-top:8px"><summary><b>Change monthly fee</b></summary><p class="mu">Currently ₹' +
            inr(e.fee) +
            ' a month. A new fee applies to all months.</p><input id="mf_' +
            t +
            '" type="number" value="' +
            qa(e.fee) +
            '"><button style="width:100%" onclick="saveFee(\'' +
            t +
            "')\">Save fee</button></details>"),
          a.length &&
            (o +=
              '<details class="c" style="margin-top:8px"><summary><b>Paid history (' +
              a.length +
              ")</b></summary>" +
              a
                .map(function (e) {
                  return (
                    '<div class="row" style="margin-top:10px"><span>' +
                    esc(e.t) +
                    '<br><span class="mu">₹' +
                    inr(e.a) +
                    '</span></span><span><button class="s" onclick="receiptOf(\'' +
                    e.k +
                    '\')">Receipt</button> <button class="s" onclick="unok(\'' +
                    e.k +
                    "')\">Undo</button></span></div>"
                  );
                })
                .join("") +
              "</details>"),
          o
        );
      }
      async function saveDue(e) {
        var t = $("ed_t_" + e).value.trim(),
          n = +$("ed_a_" + e).value;
        if (t && n > 0)
          try {
            (await fs.collection("dues").doc(e).update({ title: t, amt: n }),
              alert("Due updated"));
          } catch (e) {
            alert("Could not save");
          }
        else alert("Write a reason and an amount");
      }
      async function saveFee(e) {
        var t = +$("mf_" + e).value;
        if (t >= 0)
          try {
            (await fs.collection("students").doc(e).update({ fee: t }),
              alert("Monthly fee updated"));
          } catch (e) {
            alert("Could not save");
          }
        else alert("Enter the fee");
      }
      function remindText(e) {
        var t = items(e).filter(function (e) {
          return 0 === st(e.k, e.a) && e.a > 0;
        });
        return t.length
          ? "Hello " +
              e.name +
              ", a gentle reminder from SS Class 2.0. Your total due is ₹" +
              sum(t) +
              " (" +
              t
                .map(function (e) {
                  return e.t + " ₹" + e.a;
                })
                .join(", ") +
              '). Please pay in the app (Fees tab) and tap "I have paid". Open: ' +
              location.href.split("#")[0] +
              " Thank you."
          : "";
      }
      function sendTo(e, t, n) {
        var i = S.students.find(function (t) {
          return t._id === e;
        });
        if (i) {
          var a = i.wa || (i.ph ? "91" + i.ph : "");
          if (a) {
            var s = "due" === t ? remindText(i) : loginText(i);
            if (s) {
              var o = encodeURIComponent(s);
              "sms" === n
                ? (location.href = "sms:+" + a + "?&body=" + o)
                : window.open(
                    "https://wa.me/" + encodeURIComponent(a) + "?text=" + o,
                    "_blank",
                    "noopener,noreferrer",
                  );
            } else
              alert(
                "Nothing to remind: every due is cleared or waiting for your confirmation.",
              );
          } else
            alert(
              "This student has no phone number saved. Edit the profile and add one.",
            );
        }
      }
      function sendLogin(e, t) {
        sendTo(e, "login", t);
      }
      function feeTeacher() {
        if (remOpen) return remindView();
        var e = curM(),
          t = 0,
          n = 0;
        S.students.forEach(function (i) {
          items(i).forEach(function (i) {
            var a = remOf(i),
              s = paidOf(i.k, i.a);
            t += a;
            var o = okRec(i.k);
            o && ym(o.ts) === e && (n += s);
          });
        });
        var i =
          '<div class="stats"><div class="c stat"><div class="mu">Pending</div><b class="sv">₹' +
          inr(t) +
          '</b></div><div class="c stat"><div class="mu">Collected this month</div><b class="sv">₹' +
          inr(n) +
          "</b></div></div>";
        i += remCard();
        var a = S.students
            .filter(function (e) {
              return "free" !== e.tier;
            })
            .map(function (e) {
              return { s: e, d: dueOf(e) };
            })
            .sort(function (e, t) {
              return t.d - e.d;
            }),
          s = a.filter(function (e) {
            return e.d > 0;
          }).length;
        i +=
          '<details class="c" style="margin-top:10px"><summary><b>👥 Student Fees</b><span class="mu">' +
          (s ? s + " owing · " : "") +
          "Tap to view (" +
          a.length +
          ')</span></summary><div style="margin-top:8px">' +
          (a.length
            ? a
                .map(function (e) {
                  return (
                    '<div class="srow" style="padding:10px 0;border-top:1px solid var(--line)" onclick="openStu(\'' +
                    e.s._id +
                    "','pay')\">" +
                    stuAv(e.s) +
                    '<div class="si"><b>' +
                    esc(e.s.name) +
                    " " +
                    tierBadge(tierOfStu(e.s)) +
                    '</b><span class="mu">Class ' +
                    esc(e.s.cls) +
                    " · " +
                    esc(e.s._id) +
                    "</span></div>" +
                    chipDue(e.d) +
                    '<span class="mu">›</span></div>'
                  );
                })
                .join("")
            : '<p class="mu">No coaching students yet.</p>') +
          "</div></details>";
        var o = S.reminders
            .filter(function (e) {
              return "cld_del" === e.type;
            })
            .sort(function (e, t) {
              return (t.ts || 0) - (e.ts || 0);
            }),
          r = 0;
        return (
          S.mat.concat(S.rec, S.special, o).forEach(function (e) {
            e.bytes &&
              /res\.cloudinary\.com/.test(e.link || e.url || "") &&
              (r += +e.bytes || 0);
          }),
          (i +=
            '<details class="c" style="margin-top:10px"><summary><b>☁️ Cloudinary Storage</b><span class="mu">' +
            fmtBytes(r) +
            " / 25 GB" +
            (o.length ? " · " + o.length + " to clean" : "") +
            '</span></summary><div style="margin-top:10px"><div class="row"><div><b>Storage Used</b><br><span class="mu">' +
            fmtBytes(r) +
            " of 25 GB Free Plan</span></div><button class=\"s\" onclick=\"window.open('https://console.cloudinary.com/console/media_library','_blank','noopener,noreferrer')\">Open</button></div>" +
            (o.length
              ? '<div class="mu" style="margin-top:10px">Deleted in app (remove from Cloudinary):</div>' +
                o
                  .map(function (e) {
                    return (
                      '<div class="row" style="padding:6px 0;margin-top:6px;border-top:1px solid var(--line);gap:8px"><div style="flex:1;min-width:0"><b>' +
                      esc(e.title) +
                      '</b><br><span class="mu" style="font-size:.75rem;word-break:break-all">' +
                      esc(e.file) +
                      '</span></div><button class="s" onclick="copyCldName(\'' +
                      qa(e.file) +
                      '\')">Copy</button><button class="s" onclick="clearCldLog(\'' +
                      e._id +
                      "')\">Done ✓</button></div>"
                    );
                  })
                  .join("")
              : '<p class="mu" style="margin:8px 0 0">No pending deleted files.</p>') +
            "</div></details>"),
          (i +=
            '<details class="c" style="margin-top:10px"><summary><b>🎛️ App &amp; Membership Controls</b><span class="mu">' +
            (isEliteOn() ? "Elite ON" : "Elite OFF") +
            " · " +
            (isAiOn() ? "AI ON" : "AI OFF") +
            '</span></summary><div style="margin-top:10px;display:flex;flex-direction:column;gap:12px"><div class="row" style="padding-top:6px;border-top:1px solid var(--line)"><div><b>2% App Discount</b><br><span class="mu">' +
            (isAppDiscOn()
              ? "ON · App payers get 2% off"
              : "OFF · Full amount") +
            '</span></div><button class="' +
            (isAppDiscOn() ? "" : "s") +
            '" onclick="toggleAppDisc()">' +
            (isAppDiscOn() ? "Turn OFF" : "Turn ON") +
            '</button></div><div style="padding-top:10px;border-top:1px solid var(--line)"><div class="row"><div><b>🎖️ Elite Membership</b><br><span class="mu">' +
            (isEliteOn()
              ? "ON · Visible to students"
              : "OFF · Hidden (saved safe)") +
            '</span></div><button class="' +
            (isEliteOn() ? "" : "s") +
            '" onclick="toggleEliteOn()">' +
            (isEliteOn() ? "Turn OFF" : "Turn ON") +
            '</button></div><div class="row" style="gap:8px;margin-top:8px"><input id="el_fee" type="number" placeholder="Elite fee (Rs)" value="' +
            eliteFeeAmt() +
            '" style="margin:0;flex:1"><button onclick="saveEliteFee()">Save Fee</button></div></div><div style="padding-top:10px;border-top:1px solid var(--line)"><div class="row"><div><b>👽 Krish AI Bot</b><br><span class="mu">' +
            (isAiOn()
              ? "ON · " +
                (cfg().aiKey
                  ? "Smart Gemini AI Active ✓"
                  : "Basic Mode (Add free Gemini key below)")
              : "OFF · Hidden from all") +
            '</span></div><button class="' +
            (isAiOn() ? "" : "s") +
            '" onclick="toggleAiOn()">' +
            (isAiOn() ? "Turn OFF" : "Turn ON") +
            '</button></div><div class="row" style="gap:8px;margin-top:8px"><input id="ai_key_inp" type="password" placeholder="Paste free Gemini API Key (aistudio.google.com)" value="' +
            qa(cfg().aiKey || "") +
            '" style="margin:0;flex:1"><button onclick="saveAiKey()">Save Key</button></div></div></div></details>') +
            '<details class="c" style="margin-top:10px"><summary><b>💳 Payment Settings &amp; Export</b><span class="mu">' +
            (upiId() ? esc(upiId()) : "Set UPI ID") +
            '</span></summary><div style="margin-top:8px"><p class="mu">Students pay to this UPI ID.</p><input id="upi" placeholder="name@bank" value="' +
            qa(upiId()) +
            '"><input id="upin" placeholder="Name shown on payment" value="' +
            qa(upiName()) +
            '"><button style="width:100%" onclick="saveUpi()">Save UPI</button>' +
            upiQr(0) +
            '<button class="s" style="width:100%;margin-top:12px" onclick="exportFeesCsv()">Export Fee Report (CSV / Excel)</button></div></details>'
        );
      }
      function statusRows(e) {
        return S.students
          .map(function (t) {
            var n =
                _actById[t._id] ||
                S.activity.find(function (e) {
                  return e._id === t._id;
                }) ||
                {},
              i =
                _useById[t._id + "_" + e] ||
                S.usage.find(function (n) {
                  return n._id === t._id + "_" + e;
                }) ||
                {};
            return {
              s: t,
              inst: !!n.installed,
              last: n.last || 0,
              plat: n.platform || "",
              min: i.minutes || 0,
              opens: i.opens || 0,
              due: dueOf(t),
            };
          })
          .sort(function (e, t) {
            return (
              t.min - e.min || String(e.s.name).localeCompare(String(t.s.name))
            );
          });
      }
      function monthOpts() {
        var e = "",
          t = new Date();
        t.setDate(1);
        for (var n = 0; n < 12; n++) {
          var i = ym(t.getTime());
          ((e +=
            '<option value="' +
            i +
            '"' +
            (i === rptM ? " selected" : "") +
            ">" +
            mName(i) +
            "</option>"),
            t.setMonth(t.getMonth() - 1));
        }
        return e;
      }
      function statusView() {
        var e = statusRows(rptM),
          t = e.filter(function (e) {
            return e.inst;
          }).length,
          n = e.filter(function (e) {
            return e.min > 0;
          }).length,
          i = e.reduce(function (e, t) {
            return e + t.min;
          }, 0),
          a =
            '<select id="rptm" onchange="rptM=this.value;render()">' +
            monthOpts() +
            "</select>";
        return (
          (a +=
            '<div class="t-three"><div class="c stat"><div class="mu">Installed</div><b class="sv">' +
            t +
            "/" +
            e.length +
            '</b></div><div class="c stat"><div class="mu">Active</div><b class="sv">' +
            n +
            '</b></div><div class="c stat"><div class="mu">Total time</div><b class="sv" style="font-size:1.15rem">' +
            esc(fmtMin(i)) +
            "</b></div></div>"),
          (a +=
            '<div class="t-two" style="margin-top:12px"><button onclick="reportPdf()">Download PDF</button><button class="s" onclick="exportStatusCsv()">Export CSV (Excel)</button></div>') +
            '<details class="c" style="margin-top:10px"><summary><b>📊 Student Activity (' +
            e.length +
            ')</b><span class="mu">Most active first</span></summary><div style="margin-top:8px">' +
            (e.length
              ? e
                  .map(function (e) {
                    return (
                      '<div class="c srow" onclick="openStu(\'' +
                      e.s._id +
                      "')\">" +
                      stuAv(e.s) +
                      '<div class="si"><b>' +
                      esc(e.s.name) +
                      '</b><span class="mu">' +
                      (e.inst ? "App installed" : "Not installed") +
                      " · Last seen " +
                      esc(ago(e.last)) +
                      '</span><span class="mu">' +
                      esc(fmtMin(e.min)) +
                      " this month · opened " +
                      e.opens +
                      ' times</span></div><span class="t-chip ' +
                      (e.min > 0 ? "ok" : "due") +
                      '">' +
                      (e.min > 0 ? "Active" : "Idle") +
                      "</span></div>"
                    );
                  })
                  .join("")
              : '<p class="mu">No students yet.</p>') +
            "</div></details>"
        );
      }
      function loadScript(e) {
        return new Promise(function (t, n) {
          var i = document.createElement("script");
          ((i.src = e),
            (i.onload = t),
            (i.onerror = function () {
              n(new Error("load"));
            }),
            document.head.appendChild(i));
        });
      }
      function lat(e) {
        return String(null == e ? "" : e).replace(/[^\x20-\x7E]/g, "?");
      }
      async function reportPdf() {
        var e = rptM,
          t = statusRows(e);
        if (t.length) {
          try {
            window.jspdf ||
              (await loadScript(
                "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
              ));
          } catch (n) {
            return void reportPrint(e, t);
          }
          var n = new window.jspdf.jsPDF({ unit: "pt", format: "a4" }),
            i = [40, 62, 196, 236, 296, 384, 446, 490],
            a = 52,
            s = t.filter(function (e) {
              return e.inst;
            }).length,
            o = t.filter(function (e) {
              return e.min > 0;
            }).length,
            r = t.reduce(function (e, t) {
              return e + t.min;
            }, 0);
          (n.setFont("helvetica", "bold"),
            n.setFontSize(18),
            n.text("SS Class 2.0", 40, a),
            n.setFontSize(12),
            n.text("Student activity report", 40, a + 18),
            n.setFont("helvetica", "normal"),
            n.setFontSize(10),
            n.text("Month: " + mName(e), 400, a),
            n.text("Created: " + fdate(Date.now()), 400, a + 14),
            (a += 44),
            n.text(
              "Students: " +
                t.length +
                "    App installed: " +
                s +
                "    Used the app this month: " +
                o +
                "    Total time: " +
                fmtMin(r),
              40,
              a,
            ),
            (a += 24),
            m(),
            t.forEach(function (e, t) {
              (a > 780 && (n.addPage(), (a = 52), m()),
                t % 2 == 0 &&
                  (n.setFillColor(246, 241, 227),
                  n.rect(36, a - 11, 523, 17, "F")),
                n.setFontSize(9),
                [
                  String(t + 1),
                  lat(e.s.name).slice(0, 28),
                  lat(e.s.cls),
                  e.inst ? "Yes" : "No",
                  e.last ? fdate(e.last) : "Never",
                  fmtMin(e.min),
                  String(e.opens),
                  e.due > 0 ? "Rs " + e.due : "Clear",
                ].forEach(function (e, t) {
                  n.text(e, i[t], a);
                }),
                (a += 17));
            }));
          for (var l = n.getNumberOfPages(), c = 1; c <= l; c++)
            (n.setPage(c),
              n.setFontSize(8),
              n.setTextColor(120),
              n.text("Page " + c + " of " + l, 40, 820));
          var d = "SS-Class-activity-" + e + ".pdf",
            u = n.output("blob");
          try {
            var p = new File([u], d, { type: "application/pdf" });
            if (navigator.canShare && navigator.canShare({ files: [p] }))
              return void (await navigator.share({ files: [p], title: d }));
          } catch (e) {}
          try {
            n.save(d);
          } catch (e) {}
          openInViewer(d, "", "report.pdf", null, {
            blob: u,
            mime: "application/pdf",
          });
        } else alert("No students yet");
        function m() {
          (n.setFillColor(29, 35, 48),
            n.rect(36, a - 12, 523, 20, "F"),
            n.setTextColor(251, 248, 241),
            n.setFont("helvetica", "bold"),
            n.setFontSize(9),
            [
              "#",
              "Student",
              "Class",
              "App",
              "Last seen",
              "Time used",
              "Opened",
              "Fee",
            ].forEach(function (e, t) {
              n.text(e, i[t], a + 1);
            }),
            n.setTextColor(29, 35, 48),
            n.setFont("helvetica", "normal"),
            (a += 18));
        }
      }
      function reportPrint(e, t) {
        var n = window.open("", "_blank");
        n
          ? (n.document.write(
              "<!doctype html><title>Activity report " +
                e +
                "</title><style>body{font:13px sans-serif;margin:24px;color:#1d2330}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}th{background:#1d2330;color:#fff}</style><h2>SS Class 2.0: student activity report</h2><p>Month: " +
                esc(mName(e)) +
                "</p><table><tr><th>#</th><th>Student</th><th>Class</th><th>App</th><th>Last seen</th><th>Time used</th><th>Opened</th><th>Fee</th></tr>" +
                t
                  .map(function (e, t) {
                    return (
                      "<tr><td>" +
                      (t + 1) +
                      "</td><td>" +
                      esc(e.s.name) +
                      "</td><td>" +
                      esc(e.s.cls) +
                      "</td><td>" +
                      (e.inst ? "Yes" : "No") +
                      "</td><td>" +
                      esc(fdate(e.last)) +
                      "</td><td>" +
                      esc(fmtMin(e.min)) +
                      "</td><td>" +
                      e.opens +
                      "</td><td>" +
                      (e.due > 0 ? "Rs " + e.due : "Clear") +
                      "</td></tr>"
                    );
                  })
                  .join("") +
                "</table><script>setTimeout(function(){print()},300)<\/script>",
            ),
            n.document.close())
          : alert("Popup was blocked. Please allow popups in your browser.");
      }
      function markInstalled() {
        me &&
          !isT &&
          fs
            .collection("activity")
            .doc(me._id)
            .set(
              { sid: me._id, installed: !0, installedAt: Date.now() },
              { merge: !0 },
            )
            .catch(function () {});
      }
      function trackStart() {
        if (!isT && me) {
          var e = firebase.firestore.FieldValue,
            t = me._id,
            n = navigator.userAgent,
            i =
              (window.matchMedia &&
                window.matchMedia("(display-mode: standalone)").matches) ||
              !0 === navigator.standalone,
            a = {
              sid: t,
              last: Date.now(),
              platform: /iphone|ipad|ipod/i.test(n)
                ? "iPhone"
                : /android/i.test(n)
                  ? "Android"
                  : "Computer",
            };
          (i && (a.installed = !0),
            fs
              .collection("activity")
              .doc(t)
              .set(a, { merge: !0 })
              .catch(function () {}),
            fs
              .collection("usage")
              .doc(t + "_" + curM())
              .set(
                {
                  sid: t,
                  month: curM(),
                  opens: e.increment(1),
                  last: Date.now(),
                },
                { merge: !0 },
              )
              .catch(function () {}),
            clearInterval(hb),
            (hb = setInterval(function () {
              me &&
                !isT &&
                !1 !== navigator.onLine &&
                "visible" === document.visibilityState &&
                (fs
                  .collection("usage")
                  .doc(t + "_" + curM())
                  .set(
                    {
                      sid: t,
                      month: curM(),
                      minutes: e.increment(5),
                      last: Date.now(),
                    },
                    { merge: !0 },
                  )
                  .catch(function () {}),
                fs
                  .collection("activity")
                  .doc(t)
                  .set({ sid: t, last: Date.now() }, { merge: !0 })
                  .catch(function () {}));
            }, 3e5)));
        }
      }
      function allTests() {
        return S.tests || [];
      }
      function testsView() {
        return isT ? testsTeacher() : testsStudent();
      }
      function addQ() {
        var e = $("t_q").value.trim(),
          t = [0, 1, 2, 3].map(function (e) {
            return $("t_o" + e).value.trim();
          }),
          n = +$("t_a").value;
        e &&
        !t.some(function (e) {
          return !e;
        })
          ? (tdraft.qs.push({ q: e, o: t, a: n }),
            (tdraft.nq = ""),
            (tdraft.no = ["", "", "", ""]),
            (tdraft.na = 0),
            render())
          : alert("Write the question and all 4 options");
      }
      function delQ(e) {
        (tdraft.qs.splice(e, 1), render());
      }
      async function publishTest() {
        var e = tdraft,
          t = +e.dur;
        if (e.title.trim())
          if (e.qs.length)
            if (t > 0) {
              var n = "t" + Date.now(),
                i = e.cls,
                a = fs.collection("classes").doc(i).collection("tests").doc(n);
              try {
                var s = fs.batch();
                (s.set(a, {
                  title: e.title.trim(),
                  cls: i,
                  dur: t,
                  qs: e.qs.map(function (e) {
                    return { q: e.q, o: e.o };
                  }),
                  n: e.qs.length,
                  open: !0,
                  ts: Date.now(),
                }),
                  s.set(a.collection("key").doc("answers"), {
                    a: e.qs.map(function (e) {
                      return e.a;
                    }),
                    ts: Date.now(),
                  }),
                  await s.commit(),
                  (tdraft = {
                    title: "",
                    cls: i,
                    dur: 20,
                    qs: [],
                    nq: "",
                    no: ["", "", "", ""],
                    na: 0,
                  }),
                  render(),
                  alert("Test published for Class " + i));
              } catch (e) {
                alert("Could not publish: " + (e.message || e));
              }
            } else alert("Enter the time in minutes");
          else alert("Add at least one question");
        else alert("Write a test title");
      }
      async function toggleTest(e, t, n) {
        try {
          await fs
            .collection("classes")
            .doc(e)
            .collection("tests")
            .doc(t)
            .update({ open: n });
        } catch (e) {
          alert("Could not update");
        }
      }
      async function delTest(e, t) {
        if (await uiConfirm("Delete this test and all its results?"))
          try {
            var n = [],
              i = await fs
                .collection("results")
                .where("tid", "==", t)
                .where("cls", "==", e)
                .get(),
              a = await fs.collection("attempts").where("tid", "==", t).get();
            (i.docs.forEach(function (e) {
              n.push(e.ref);
            }),
              a.docs.forEach(function (e) {
                n.push(e.ref);
              }));
            var s = fs.collection("classes").doc(e).collection("tests").doc(t);
            (n.push(s.collection("key").doc("answers"), s),
              await commitDeletes(n));
          } catch (e) {
            alert("Could not delete");
          }
      }
      function testsTeacher() {
        var e = ["A", "B", "C", "D"],
          t =
            '<details class="c"' +
            (tdraft.qs.length || tdraft.title ? " open" : "") +
            '><summary><b>＋ Create a test</b></summary><input placeholder="Test title (e.g. Maths Mock 1)" value="' +
            qa(tdraft.title) +
            '" oninput="tdraft.title=this.value"><div class="t-two"><div><label class="t-lb">Class</label><select onchange="tdraft.cls=this.value">' +
            CLASSES.map(function (e) {
              return (
                "<option" +
                (e === tdraft.cls ? " selected" : "") +
                ">" +
                e +
                "</option>"
              );
            }).join("") +
            '</select></div><div><label class="t-lb">Time (minutes)</label><input type="number" value="' +
            qa(tdraft.dur) +
            '" oninput="tdraft.dur=this.value"></div></div><div class="t-sech"><span>Questions (' +
            tdraft.qs.length +
            ")</span></div>" +
            tdraft.qs
              .map(function (t, n) {
                return (
                  '<div class="t-qv"><div class="row"><b>Q' +
                  (n + 1) +
                  ". " +
                  esc(t.q) +
                  '</b><button class="s" onclick="delQ(' +
                  n +
                  ')">✕</button></div>' +
                  t.o
                    .map(function (n, i) {
                      return (
                        '<div class="mu"' +
                        (i === t.a
                          ? ' style="color:var(--ok);font-weight:700"'
                          : "") +
                        ">" +
                        e[i] +
                        ". " +
                        esc(n) +
                        (i === t.a ? " ✓" : "") +
                        "</div>"
                      );
                    })
                    .join("") +
                  "</div>"
                );
              })
              .join("") +
            '<div class="t-qb"><label class="t-lb">New question</label><input id="t_q" placeholder="Write the question" value="' +
            qa(tdraft.nq || "") +
            '" oninput="tdraft.nq=this.value">' +
            [0, 1, 2, 3]
              .map(function (t) {
                return (
                  '<input id="t_o' +
                  t +
                  '" placeholder="Option ' +
                  e[t] +
                  '" value="' +
                  qa((tdraft.no && tdraft.no[t]) || "") +
                  '" oninput="tdraft.no[' +
                  t +
                  ']=this.value">'
                );
              })
              .join("") +
            '<label class="t-lb">Correct answer</label><select id="t_a" onchange="tdraft.na=+this.value">' +
            e
              .map(function (e, t) {
                return (
                  '<option value="' +
                  t +
                  '"' +
                  (t === (tdraft.na || 0) ? " selected" : "") +
                  ">" +
                  e +
                  "</option>"
                );
              })
              .join("") +
            '</select><button class="s" style="width:100%;margin-top:8px" onclick="addQ()">Add this question</button></div><button style="width:100%;margin-top:12px" onclick="publishTest()">Publish test</button></details>',
          n = allTests()
            .slice()
            .sort(function (e, t) {
              return (t.ts || 0) - (e.ts || 0);
            }),
          i = S.attempts.filter(function (e) {
            return e.submitted && !e.graded;
          }).length;
        return (
          (t +=
            '<div class="t-sech"><span>Your tests (' +
            n.length +
            ")" +
            (i ? " · " + i + " to grade" : "") +
            "</span></div>") +
          (n.length
            ? n
                .map(function (e) {
                  var t = S.results.filter(function (t) {
                      return t.tid === e._id;
                    }),
                    n = S.students.filter(function (t) {
                      return t.cls === e.cls;
                    }),
                    i = {};
                  t.forEach(function (e) {
                    i[e.sid] = e;
                  });
                  var a = t.length
                      ? Math.round(
                          t.reduce(function (e, t) {
                            return e + (t.score / t.total) * 100;
                          }, 0) / t.length,
                        )
                      : 0,
                    s = n
                      .map(function (e) {
                        return { s: e, r: i[e._id] };
                      })
                      .sort(function (e, t) {
                        return (
                          (t.r ? t.r.score / t.r.total : -1) -
                          (e.r ? e.r.score / e.r.total : -1)
                        );
                      });
                  return (
                    '<div class="c" style="margin-top:8px"><div class="row"><div><b>' +
                    esc(e.title) +
                    '</b><br><span class="mu">Class ' +
                    esc(e.cls) +
                    " · " +
                    e.dur +
                    " min · " +
                    e.qs.length +
                    ' questions</span></div><span class="t-chip ' +
                    (!1 !== e.open ? "ok" : "due") +
                    '">' +
                    (!1 !== e.open ? "Open" : "Closed") +
                    '</span></div><div class="mu" style="margin-top:6px">' +
                    t.length +
                    " of " +
                    n.length +
                    " students attempted" +
                    (t.length ? " · average " + a + "%" : "") +
                    '</div><details style="margin-top:8px"><summary class="mu">Results</summary>' +
                    (s.length
                      ? s
                          .map(function (t) {
                            return (
                              '<div class="row" style="margin-top:8px"><span>' +
                              esc(t.s.name) +
                              "</span><b>" +
                              (t.r
                                ? t.r.score + "/" + t.r.total
                                : '<span class="mu">Not attempted</span>') +
                              "</b>" +
                              (attT(e._id, t.s._id) &&
                              attT(e._id, t.s._id).submitted &&
                              !t.r
                                ? ' <span class="mu">· grading</span>'
                                : "") +
                              (t.r || attT(e._id, t.s._id)
                                ? '<button class="s" style="min-height:34px;padding:4px 10px;margin-left:8px" onclick="resetAtt(\'' +
                                  e._id +
                                  "','" +
                                  t.s._id +
                                  "')\">Retake</button>"
                                : "") +
                              "</div>"
                            );
                          })
                          .join("")
                      : '<p class="mu">No students in this class.</p>') +
                    '</details><div class="t-two" style="margin-top:10px">' +
                    (e.qs.some(function (e) {
                      return void 0 !== e.a;
                    })
                      ? '<button class="s" onclick="migrateTest(\'' +
                        e.cls +
                        "','" +
                        e._id +
                        "')\">Secure answers</button>"
                      : "") +
                    '<button class="s" onclick="toggleTest(\'' +
                    e.cls +
                    "','" +
                    e._id +
                    "'," +
                    (!1 !== e.open ? "false" : "true") +
                    ')">' +
                    (!1 !== e.open ? "Close test" : "Reopen test") +
                    '</button><button class="s t-danger" onclick="delTest(\'' +
                    e.cls +
                    "','" +
                    e._id +
                    "')\">Delete</button></div></div>"
                  );
                })
                .join("")
            : '<p class="mu">No tests yet. Create your first one above.</p>')
        );
      }
      function fmtT(e) {
        var t = Math.ceil(e / 1e3);
        return (
          ("0" + Math.floor(t / 60)).slice(-2) +
          ":" +
          ("0" + (t % 60)).slice(-2)
        );
      }
      var migrating = {};
      function mergeSec() {
        var e = {};
        (S.secrets.forEach(function (t) {
          e[t._id] = t.pw;
        }),
          S.students.forEach(function (t) {
            void 0 !== e[t._id]
              ? (t.pw = e[t._id])
              : t.pw &&
                !migrating[t._id] &&
                ((migrating[t._id] = 1),
                fs
                  .collection("secrets")
                  .doc(t._id)
                  .set({ pw: t.pw })
                  .then(function () {
                    return fs
                      .collection("students")
                      .doc(t._id)
                      .update({ pw: firebase.firestore.FieldValue.delete() });
                  })
                  .catch(function (e) {
                    (console.log("migrate", t._id, (e && e.code) || e),
                      delete migrating[t._id]);
                  }));
          }));
      }
      var gradingNow = {},
        keyCache = {};
      function getKey(e, t) {
        var n = e + "|" + t;
        if (!keyCache[n]) {
          var i = fs.collection("classes").doc(e).collection("tests").doc(t);
          keyCache[n] = Promise.all([
            i.get(),
            i.collection("key").doc("answers").get(),
          ])
            .then(function (e) {
              if (!e[0].exists) return null;
              var t = e[0].data();
              return {
                title: t.title,
                dur: t.dur,
                correct: e[1].exists
                  ? e[1].data().a
                  : t.qs.map(function (e) {
                      return e.a;
                    }),
              };
            })
            .catch(function (e) {
              throw (delete keyCache[n], e);
            });
        }
        return keyCache[n];
      }
      async function gradeOne(e) {
        var t = e.data(),
          n = e.id;
        if (!t.graded && !gradingNow[n]) {
          gradingNow[n] = 1;
          try {
            var i = await getKey(t.cls, t.tid);
            if (!i)
              return void (await fs
                .collection("attempts")
                .doc(n)
                .update({ graded: !0, gradeError: "test-missing" }));
            var a = Array.isArray(t.ans) ? t.ans : [],
              s = Array.isArray(t.perm) ? t.perm : null,
              o = 0;
            i.correct.forEach(function (e, t) {
              (function (e, t) {
                return s && "number" == typeof t && t >= 0 && t < 4 ? s[4 * e + t] : t;
              })(t, a[t]) === e && o++;
            });
            var r =
              !(!t.createdAt || !t.submittedAt) &&
              t.submittedAt.toMillis() >
                t.createdAt.toMillis() + 6e4 * i.dur + 6e4;
            r && (o = 0);
            var l = fs.collection("attempts").doc(n),
              c = fs
                .collection("results")
                .doc(t.cls + "_" + t.tid + "_" + t.sid);
            await fs
              .runTransaction(function (e) {
                return e.get(l).then(function (n) {
                  n.exists &&
                    !n.data().graded &&
                    (e.set(c, {
                      sid: t.sid,
                      name: t.name || "",
                      tid: t.tid,
                      title: t.title || i.title || "",
                      cls: t.cls,
                      score: o,
                      total: i.correct.length,
                      ans: a,
                      perm: s || [],
                      correct: i.correct,
                      late: r,
                      ts: Date.now(),
                    }),
                    e.update(l, { graded: !0 }));
                });
              })
              .then(function () {
                updateLeaderboard(t.cls, t.tid);
              });
          } catch (e) {
            console.log("grade", n, (e && e.code) || e);
          } finally {
            delete gradingNow[n];
          }
        }
      }
      function watchGrading() {
        unsubs.push(
          fs
            .collection("attempts")
            .where("submitted", "==", !0)
            .onSnapshot(
              function (e) {
                e.docs.forEach(function (e) {
                  e.data().graded || gradeOne(e);
                });
              },
              function (e) {
                console.log("attempts", e.code);
              },
            ),
        );
      }
      function attOf(e) {
        return S.attempts.find(function (t) {
          return t._id === e + "_" + me._id;
        });
      }
      var saveT = null;
      function resumeTest(e, t) {
        ((qz = {
          t: e,
          ans: (t.ans || []).map(function (e) {
            return e < 0 ? null : e;
          }),
          perm: t.perm || ident(e.qs.length),
          end: t.start + 6e4 * e.dur,
          key: e._id + "_" + me._id,
        }),
          (rv = null),
          clearInterval(qtm),
          (qtm = setInterval(tickTest, 1e3)),
          render(),
          window.scrollTo(0, 0));
      }
      async function startTest(e) {
        var t = allTests().find(function (t) {
          return t._id === e;
        });
        if (t) {
          var n = attOf(e);
          if (!n || !n.submitted)
            if (n) resumeTest(t, n);
            else if (
              await uiConfirm(
                "You have " +
                  t.dur +
                  " minutes for " +
                  t.qs.length +
                  " questions. The timer cannot be paused. Start now?",
              )
            ) {
              var i = Date.now(),
                a = shuffled(t.qs.length);
              fs.collection("attempts")
                .doc(e + "_" + me._id)
                .set({
                  sid: me._id,
                  name: me.name,
                  cls: t.cls,
                  tid: e,
                  title: t.title,
                  dur: t.dur,
                  start: i,
                  createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                  ans: [],
                  perm: a,
                  submitted: !1,
                  graded: !1,
                })
                .then(function () {
                  resumeTest(t, { start: i, ans: [], perm: a });
                })
                .catch(function () {
                  alert(
                    "Could not start the test. Check your internet and try again.",
                  );
                });
            }
        }
      }
      function tickTest() {
        if (qz) {
          var e = qz.end - Date.now(),
            t = $("qtimer");
          (t &&
            ((t.textContent = fmtT(Math.max(0, e))),
            t.classList.toggle("low", e < 6e4)),
            e <= 0 && (clearInterval(qtm), submitTest(!0)));
        } else clearInterval(qtm);
      }
      function saveAns() {
        if (qz) {
          var e = qz.key,
            t = qz.t.qs.map(function (e, t) {
              return null == qz.ans[t] ? -1 : qz.ans[t];
            });
          clearTimeout(saveT);
          var n = $("qsave");
          (n && (n.textContent = "Saving..."),
            (saveT = setTimeout(function () {
              fs.collection("attempts")
                .doc(e)
                .update({ ans: t })
                .then(function () {
                  var e = $("qsave");
                  e && (e.textContent = "Saved ✓");
                })
                .catch(function () {
                  var e = $("qsave");
                  e && (e.textContent = "Kept offline");
                });
            }, 400)));
        }
      }
      function pick(e, t) {
        if (qz) {
          ((qz.ans[e] = t),
            Array.prototype.forEach.call(
              document.querySelectorAll('.t-opt[data-q="' + e + '"]'),
              function (e) {
                e.classList.toggle("sel", +e.dataset.o === t);
              },
            ));
          var n = qz.ans.filter(function (e) {
              return null != e;
            }).length,
            i = $("qprog"),
            a = $("qcount");
          (i && (i.style.width = Math.round((n / qz.t.qs.length) * 100) + "%"),
            a && (a.textContent = n + "/" + qz.t.qs.length + " answered"),
            saveAns());
        }
      }
      async function submitTest(e) {
        if (qz) {
          var t = qz.t,
            n = qz.key,
            i = qz.ans.filter(function (e) {
              return null != e;
            }).length;
          if (
            e ||
            !(i < t.qs.length) ||
            (await uiConfirm(
              t.qs.length - i + " question(s) are not answered. Submit anyway?",
            ))
          ) {
            (clearInterval(qtm), clearTimeout(saveT));
            var a = t.qs.map(function (e, t) {
              return null == qz.ans[t] ? -1 : qz.ans[t];
            });
            try {
              (await withTimeout(
                fs.collection("attempts").doc(n).update({
                  ans: a,
                  submitted: !0,
                  submittedAt: firebase.firestore.FieldValue.serverTimestamp(),
                }),
                15e3,
              ),
                (qz = null),
                render(),
                window.scrollTo(0, 0));
            } catch (e) {
              alert(
                e && e.timeout
                  ? "Submit is taking long. Your answers are kept on this screen. Keep the page open and tap Submit again when your internet is back."
                  : "Could not submit. Check your internet and tap Submit again.",
              );
            }
          }
        }
      }
      function withTimeout(e, t) {
        return new Promise(function (resolve, reject) {
          var settled = !1;
          var timer = setTimeout(function () {
            if (settled) return;
            settled = !0;
            var err = new Error("timeout");
            err.timeout = !0;
            reject(err);
          }, t);
          Promise.resolve(e).then(
            function (value) {
              if (settled) return;
              settled = !0;
              clearTimeout(timer);
              resolve(value);
            },
            function (err) {
              if (settled) return;
              settled = !0;
              clearTimeout(timer);
              reject(err);
            },
          );
        });
      }
      function reviewTest(e) {
        pushNav();
        var t = allTests().find(function (t) {
            return t._id === e;
          }),
          n = S.results.find(function (t) {
            return t._id === e + "_" + me._id;
          });
        t && n && ((rv = { t: t, rec: n }), render(), window.scrollTo(0, 0));
      }
      function leaveReview() {
        ((rv = null), render());
      }
      function testsStudent() {
        if (qz) return quizView();
        if (rv) return reviewView();
        var e = allTests()
          .filter(function (e) {
            return (
              e.cls === me.cls &&
              (!1 !== e.open ||
                attOf(e._id) ||
                S.results.some(function (t) {
                  return t.tid === e._id;
                }))
            );
          })
          .sort(function (e, t) {
            return (t.ts || 0) - (e.ts || 0);
          });
        if (!e.length)
          return '<div class="c" style="text-align:center;padding:26px"><b>No tests yet</b><p class="mu">Your teacher will add mock tests and quizzes here.</p></div>';
        var t = function (e) {
            var t,
              n = S.results.find(function (t) {
                return t._id === e._id + "_" + me._id;
              }),
              i = attOf(e._id),
              a = S.leaderboards.find(function (t) {
                return t._id === e._id;
              });
            t = n
              ? '<div class="row" style="margin-top:10px"><span><b style="font-size:1.2rem;color:var(--ac)">' +
                n.score +
                "/" +
                n.total +
                '</b> <span class="mu">(' +
                Math.round((n.score / (n.total || 1)) * 100) +
                '%)</span></span><button class="s" onclick="reviewTest(\'' +
                e._id +
                "')\">Review answers</button></div>"
              : i && i.submitted
                ? '<p class="mu" style="margin:10px 0 0">Submitted. Checking your score...</p>'
                : i
                  ? '<button style="width:100%;margin-top:10px" onclick="startTest(\'' +
                    e._id +
                    "')\">Resume test</button>"
                  : !1 === e.open
                    ? '<p class="mu" style="margin:10px 0 0">This test is closed.</p>'
                    : '<button style="width:100%;margin-top:10px" onclick="startTest(\'' +
                      e._id +
                      "')\">Start test</button>";
            var s =
              a && a.top && a.top.length
                ? '<details style="margin-top:8px"><summary class="mu">🏆 Class Top 3</summary>' +
                  a.top
                    .map(function (e, t) {
                      return (
                        '<div class="row" style="margin-top:4px"><span>#' +
                        (t + 1) +
                        " " +
                        esc(e.name) +
                        "</span><b>" +
                        e.score +
                        "/" +
                        e.total +
                        "</b></div>"
                      );
                    })
                    .join("") +
                  "</details>"
                : "";
            return (
              '<div class="c" style="margin-top:8px"><div class="row"><div><b>' +
              esc(e.title) +
              '</b><br><span class="mu">' +
              e.dur +
              " min · " +
              e.qs.length +
              " questions</span></div>" +
              (n ? '<span class="t-chip ok">Done</span>' : "") +
              "</div>" +
              t +
              s +
              "</div>"
            );
          },
          n = e.filter(function (e) {
            return !S.results.some(function (t) {
              return t._id === e._id + "_" + me._id;
            });
          }),
          i = e.filter(function (e) {
            return S.results.some(function (t) {
              return t._id === e._id + "_" + me._id;
            });
          }),
          a = perfCard() + n.map(t).join("");
        return (
          i.length &&
            (a +=
              '<details class="c" style="margin-top:10px"><summary><b>✅ Completed Tests (' +
              i.length +
              ')</b><span class="mu">Tap to view scores</span></summary><div>' +
              i.map(t).join("") +
              "</div></details>"),
          a
        );
      }
      function shuffled(e) {
        for (var t = [], n = 0; n < e; n++) {
          for (var i = [0, 1, 2, 3], a = 3; a > 0; a--) {
            var s = Math.floor(Math.random() * (a + 1)),
              o = i[a];
            ((i[a] = i[s]), (i[s] = o));
          }
          t.push.apply(t, i);
        }
        return t;
      }
      function ident(e) {
        for (var t = [], n = 0; n < e; n++) t.push(0, 1, 2, 3);
        return t;
      }
      function attT(e, t) {
        return S.attempts.find(function (n) {
          return n._id === e + "_" + t;
        });
      }
      async function resetAtt(e, t) {
        if (
          await uiConfirm(
            "Let this student take the test again? Their previous score will be removed.",
          )
        )
          try {
            var n = fs.batch();
            (n.delete(fs.collection("attempts").doc(e + "_" + t)),
              n.delete(fs.collection("results").doc(e + "_" + t)),
              await n.commit());
          } catch (e) {
            alert("Could not reset");
          }
      }
      async function migrateTest(e, t) {
        var n = allTests().find(function (e) {
          return e._id === t;
        });
        if (
          n &&
          (await uiConfirm(
            "Move this test's answers to the protected key and remove them from the test? Students will then see only the questions.",
          ))
        )
          try {
            var i = fs.collection("classes").doc(e).collection("tests").doc(t),
              a = fs.batch();
            (a.set(i.collection("key").doc("answers"), {
              a: n.qs.map(function (e) {
                return null == e.a ? 0 : e.a;
              }),
              ts: Date.now(),
            }),
              a.update(i, {
                qs: n.qs.map(function (e) {
                  return { q: e.q, o: e.o };
                }),
              }),
              await a.commit(),
              alert("Answers secured."));
          } catch (e) {
            alert("Could not update: " + (e.message || e));
          }
      }
      function quizView() {
        var e = qz.t,
          t = ["A", "B", "C", "D"],
          n = qz.ans.filter(function (e) {
            return null != e;
          }).length,
          i = qz.perm || ident(e.qs.length),
          a =
            '<div class="c t-timer"><div class="row"><b>' +
            esc(e.title) +
            '</b><span id="qtimer" class="t-tm">' +
            fmtT(Math.max(0, qz.end - Date.now())) +
            '</span></div><div class="t-pbar"><i id="qprog" style="width:' +
            Math.round((n / e.qs.length) * 100) +
            '%"></i></div><div class="mu" style="margin-top:6px"><span id="qcount">' +
            n +
            "/" +
            e.qs.length +
            ' answered</span> <span id="qsave" style="color:var(--ok);margin-left:8px;font-weight:700"></span></div></div>';
        return (
          (a += e.qs
            .map(function (n, a) {
              return (
                '<div class="c" style="margin-top:12px"><div class="mu">Question ' +
                (a + 1) +
                " of " +
                e.qs.length +
                "</div><b>" +
                esc(n.q) +
                "</b>" +
                [0, 1, 2, 3]
                  .map(function (e) {
                    var s = i[4 * a + e];
                    return (
                      '<div class="t-opt' +
                      (qz.ans[a] === e ? " sel" : "") +
                      '" data-q="' +
                      a +
                      '" data-o="' +
                      e +
                      '" onclick="pick(' +
                      a +
                      "," +
                      e +
                      ')"><b>' +
                      t[e] +
                      "</b> " +
                      esc(n.o[s]) +
                      "</div>"
                    );
                  })
                  .join("") +
                "</div>"
              );
            })
            .join("")) +
          '<button style="width:100%;margin-top:14px" onclick="submitTest()">Submit test</button>'
        );
      }
      function reviewView() {
        var e = rv.t,
          t = rv.rec,
          n = ["A", "B", "C", "D"],
          i = t.total || 1,
          a = t.correct || [],
          s = t.perm && t.perm.length ? t.perm : ident(e.qs.length);
        return (
          '<button class="t-back" onclick="leaveReview()">‹ All tests</button><div class="c due-card"><div class="mu">' +
          esc(e.title) +
          "</div><h2>" +
          t.score +
          "/" +
          t.total +
          '</h2><div class="mu">' +
          Math.round((t.score / i) * 100) +
          "% correct</div></div>" +
          e.qs
            .map(function (e, i) {
              var o = t.ans[i],
                r = a[i];
              return (
                '<div class="c" style="margin-top:12px"><div class="mu">Question ' +
                (i + 1) +
                "</div><b>" +
                esc(e.q) +
                "</b>" +
                [0, 1, 2, 3]
                  .map(function (t) {
                    var a = s[4 * i + t],
                      l = a === r,
                      c = t === o;
                    return (
                      '<div class="t-opt' +
                      (l ? " right" : c ? " wrong" : "") +
                      '"><b>' +
                      n[t] +
                      "</b> " +
                      esc(e.o[a]) +
                      (l ? " ✓" : "") +
                      (c && !l ? " (your answer)" : "") +
                      "</div>"
                    );
                  })
                  .join("") +
                (null == o || o < 0
                  ? '<div class="mu" style="margin-top:6px">Not answered</div>'
                  : "") +
                "</div>"
              );
            })
            .join("")
        );
      }
      var remOpen = !1;
      function toRemind() {
        return S.students
          .map(function (e) {
            return {
              s: e,
              amt: sum(
                items(e).filter(function (e) {
                  return 0 === st(e.k, e.a) && e.a > 0;
                }),
              ),
              has: !(!e.wa && !e.ph),
            };
          })
          .filter(function (e) {
            return e.amt > 0;
          });
      }
      function sentRec(e) {
        return S.reminders.find(function (t) {
          return t._id === e + "_" + curM();
        });
      }
      function remCard() {
        var e = toRemind();
        if (!e.length) return "";
        var t = e.filter(function (e) {
          return sentRec(e.s._id);
        }).length;
        return (
          '<div class="c" style="margin-top:10px"><div class="row"><div><b>Monthly reminders</b><br><span class="mu">' +
          t +
          " of " +
          e.length +
          " reminded for " +
          esc(mName(curM())) +
          '</span></div><button onclick="openRem()">Remind all</button></div><div class="t-pbar"><i style="width:' +
          Math.round((t / e.length) * 100) +
          '%"></i></div></div>'
        );
      }
      function openRem() {
        (pushNav(), (remOpen = !0), render(), window.scrollTo(0, 0));
      }
      function closeRem() {
        ((remOpen = !1), render(), window.scrollTo(0, 0));
      }
      async function markSent(e, t) {
        try {
          await fs
            .collection("reminders")
            .doc(e + "_" + curM())
            .set({ sid: e, month: curM(), how: t, ts: Date.now() });
        } catch (e) {}
      }
      function remindNow(e, t) {
        var n = S.students.find(function (t) {
          return t._id === e;
        });
        n &&
          (n.wa || n.ph
            ? (markSent(e, t), sendTo(e, "due", t))
            : alert(
                "This student has no phone number saved. Edit the profile and add one.",
              ));
      }
      function remindNext() {
        var e = toRemind()
          .filter(function (e) {
            return e.has && !sentRec(e.s._id);
          })
          .sort(function (e, t) {
            return t.amt - e.amt;
          })[0];
        e
          ? remindNow(e.s._id, "wa")
          : alert("Everyone who owes has been reminded this month.");
      }
      async function remindAllInApp() {
        var e = toRemind();
        if (e.length) {
          if (
            await uiConfirm(
              "Send an instant in-app fee reminder to all " +
                e.length +
                " owing student(s)?",
            )
          )
            try {
              var t = fs.batch(),
                n = Date.now(),
                i = curM(),
                a = {};
              (e.forEach(function (e) {
                ((a[e.s.cls] = !0),
                  t.set(
                    fs.collection("reminders").doc(e.s._id + "_" + i),
                    { sid: e.s._id, m: i, ts: n },
                    { merge: !0 },
                  ));
              }),
                Object.keys(a).forEach(function (e) {
                  t.set(
                    fs
                      .collection("classes")
                      .doc(e)
                      .collection("notices")
                      .doc("feerem_" + i),
                    {
                      cls: e,
                      feeRem: !0,
                      title: "Fee Reminder · " + mName(i),
                      body: "Please clear your pending tuition fees from the Total Due card on Home.",
                      ts: n,
                    },
                  );
                }),
                await t.commit(),
                toast(
                  "Reminder sent to all " +
                    e.length +
                    " students inside the app! 🔔",
                ));
            } catch (e) {
              alert("Could not send reminders");
            }
        } else alert("Nobody owes anything");
      }
      function remindView() {
        var e = toRemind().sort(function (e, t) {
            return (
              (sentRec(e.s._id) ? 1 : 0) - (sentRec(t.s._id) ? 1 : 0) ||
              t.amt - e.amt
            );
          }),
          t = e.filter(function (e) {
            return sentRec(e.s._id);
          }).length,
          n =
            '<button class="t-back" onclick="closeRem()">‹ Fees</button><div class="c due-card"><div class="mu">Remind all · ' +
            esc(mName(curM())) +
            "</div><h2>" +
            t +
            " of " +
            e.length +
            ' sent</h2><div class="mu">Students who still owe money</div></div>';
        return e.length
          ? ((n +=
              '<button style="width:100%;margin-top:12px" onclick="remindAllInApp()">🔔 Send In-App Reminder to All (' +
              e.length +
              ")</button>"),
            (n +=
              '<button class="t-wa" style="width:100%;margin-top:8px" onclick="remindNext()">Send one-by-one on WhatsApp</button><p class="mu" style="margin:6px 2px 0">In-App reminder alerts all owing students immediately inside the app. WhatsApp opens one chat at a time.</p>') +
              e
                .map(function (e) {
                  var t = sentRec(e.s._id),
                    n = e.s._id;
                  return (
                    '<div class="c" style="margin-top:8px"><div class="row" style="flex-wrap:nowrap"><div class="av">' +
                    initial(e.s.name) +
                    '</div><div class="si"><b>' +
                    esc(e.s.name) +
                    '</b><span class="mu">Class ' +
                    esc(e.s.cls) +
                    " · owes ₹" +
                    inr(e.amt) +
                    "</span></div>" +
                    (t
                      ? '<span class="t-chip ok">Sent</span>'
                      : e.has
                        ? ""
                        : '<span class="t-chip due">No phone</span>') +
                    "</div>" +
                    (t
                      ? '<div class="mu" style="margin-top:6px">Reminded ' +
                        esc(ago(t.ts)) +
                        " by " +
                        ("sms" === t.how ? "SMS" : "WhatsApp") +
                        "</div>"
                      : "") +
                    (e.has
                      ? '<div class="t-two" style="margin-top:10px"><button class="t-wa" onclick="remindNow(\'' +
                        n +
                        "','wa')\">" +
                        (t ? "WhatsApp again" : "WhatsApp") +
                        '</button><button class="s" onclick="remindNow(\'' +
                        n +
                        "','sms')\">" +
                        (t ? "SMS again" : "SMS") +
                        "</button></div>"
                      : "") +
                    "</div>"
                  );
                })
                .join(""))
          : n +
              '<div class="c" style="text-align:center;padding:24px;margin-top:12px"><b>Nobody owes anything</b><p class="mu">All dues are cleared or waiting for your confirmation.</p></div>';
      }
      function greet() {
        var e = new Date().getHours();
        return e < 12
          ? "Good morning"
          : e < 17
            ? "Good afternoon"
            : "Good evening";
      }
      var T_ICO = {
        home: "🏠",
        live: "🔴",
        rec: "🎬",
        mat: "📚",
        tests: "📝",
        fee: "💰",
        stu: "👥",
        status: "📊",
        hw: "📓",
        doubts: "💬",
        notice: "📢",
        formula: "📐",
        special: "🎖️",
        offline: "📥",
        idcard: "🪪",
        bell: "🔔",
        hand: "✍️",
        typed: "📄",
      };
      function tile(e, t, n, i, a) {
        return (
          '<div class="tile" data-t="' +
          e +
          '" role="button" tabindex="0" onclick="' +
          (a || "go('" + e + "')") +
          '">' +
          (i ? '<i class="tdot"></i>' : "") +
          '<span class="tic" style="font-size:1.35rem;line-height:1">' +
          (T_ICO[e] || "✨") +
          "</span><b>" +
          t +
          '</b><span class="mu">' +
          n +
          "</span></div>"
        );
      }
      function nUp(e) {
        return e.filter(function (e) {
          return !ended(e);
        }).length;
      }
      function homeView() {
        var e,
          t = new Date().toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
          });
        if (isT) {
          var n = curM(),
            i = 0,
            a = 0;
          S.students.forEach(function (e) {
            items(e).forEach(function (e) {
              var t = remOf(e),
                s = paidOf(e.k, e.a);
              i += t;
              var o = okRec(e.k);
              o && ym(o.ts) === n && (a += s);
            });
          });
          var s = statusRows(n),
            o = s.filter(function (e) {
              return e.min > 0;
            }).length,
            r = s.filter(function (e) {
              return e.inst;
            }).length,
            l = toRemind().length;
          return (
            (e =
              '<div class="hm-hero"><div><div class="mu">' +
              esc(t) +
              '</div><h2>Welcome back</h2></div><span class="t-chip">Teacher</span></div>' +
              bdayCard()),
            (e +=
              '<div class="hm-stats"><div class="c stat"><div class="mu">Students</div><b class="sv">' +
              S.students.length +
              '</b></div><div class="c stat"><div class="mu">Pending</div><b class="sv">₹' +
              inr(i) +
              '</b></div><div class="c stat"><div class="mu">Collected</div><b class="sv">₹' +
              inr(a) +
              '</b></div><div class="c stat"><div class="mu">Active</div><b class="sv">' +
              o +
              "</b></div></div>") +
              '<div class="t-sech"><span>Manage</span></div><div class="grid">' +
              tile("stu", "Students", S.students.length + " enrolled") +
              tile(
                "fee",
                "Fees",
                i > 0 ? "₹" + inr(i) + " pending" : "All clear",
                i > 0,
              ) +
              tile("status", "Report", r + " installed the app") +
              tile("tests", "Tests", (S.tests || []).length + " created") +
              tile("live", "Live classes", nUp(S.live) + " upcoming") +
              tile("rec", "Recordings", S.rec.length + " videos") +
              tile("mat", "Material", S.mat.length + " files") +
              tile("hw", "Homework", S.hw.length + " assigned") +
              tile(
                "doubts",
                "Doubts",
                S.doubts.filter(function (e) {
                  return !e.reply;
                }).length + " unanswered",
                S.doubts.some(function (e) {
                  return !e.reply;
                }),
              ) +
              tile("notice", "Notices", S.notices.length + " posted") +
              tile("formula", "Formulas", S.formulas.length + " cards") +
              tile("special", "Special Section", S.special.length + " items") +
              tile(
                "bell",
                "Remind all",
                l ? l + " to remind" : "Nobody owes",
                l > 0,
                "remHome()",
              ) +
              "</div>"
          );
        }
        var c = dueOf(me),
          d = sorted(
            mine(S.live).filter(function (e) {
              return !ended(e);
            }),
            "when",
            1,
          )[0],
          u = allTests().filter(function (e) {
            var t = attOf(e._id);
            return !(
              e.cls !== me.cls ||
              !1 === e.open ||
              (t && t.submitted) ||
              S.results.some(function (t) {
                return t.tid === e._id;
              })
            );
          }).length,
          p = tierOfStu(me);
        return (
          (e =
            '<div class="hm-hero"><div><div class="mu">' +
            greet() +
            "</div><h2>" +
            esc(me.name) +
            " " +
            tierBadge(p) +
            '</h2></div><span class="t-chip">Class ' +
            esc(me.cls) +
            " · " +
            tierName(p) +
            "</span></div>"),
          (e += holidayCard() + bdayCard() + pinnedNotices()),
          (e +=
            '<div class="hm-two"><div class="c due-card" onclick="openPay()"><div class="mu">Total due</div><h2>₹' +
            inr(c) +
            '</h2><div class="mu">' +
            (c > 0 ? "Tap to pay" : "All clear") +
            '</div></div><div class="c hm-next" onclick="go(\'live\')"><div class="mu">Next class</div>' +
            (d
              ? "<b>" +
                esc(d.title) +
                '</b><span class="mu">' +
                esc((d.when || "").replace("T", " ")) +
                "</span>"
              : '<b>Nothing scheduled</b><span class="mu">Check back soon</span>') +
            "</div></div>") +
            (badgesCard() + myAccountCard()) +
            '<div class="t-sech"><span>Explore</span></div><div class="grid">' +
            tile("live", "Live classes", nUp(mine(S.live)) + " upcoming") +
            tile("rec", "Recordings", mine(S.rec).length + " videos") +
            tile("mat", "Material", mine(S.mat).length + " files") +
            tile("tests", "Tests", u ? u + " to take" : "All done", u > 0) +
            tile(
              "fee",
              "Fees",
              c > 0 ? "₹" + inr(c) + " due" : "All clear",
              c > 0,
            ) +
            tile("hw", "Homework", pendHw() + " pending", pendHw() > 0) +
            tile("doubts", "Doubts", myDoubtsCount() + " in class") +
            tile("formula", "Formulas", mine(S.formulas).length + " cards") +
            (isEliteOn()
              ? tile(
                  "special",
                  "Special Section",
                  "elite" === p ? "Mind Map · Books · Sheets" : "🎖️ Elite only",
                )
              : "") +
            tile(
              "offline",
              "Offline Saved",
              Object.keys(offMap).length + " files",
            ) +
            tile(
              "idcard",
              "Your ID Card",
              "View & download",
              !1,
              "openIdCard()",
            ) +
            "</div>"
        );
      }
      function remHome() {
        (go("fee"), openRem());
      }
      var HOLIDAYS = {
        "01-01": [
          "🎉",
          "Happy New Year!",
          "Wishing you a focused, joyful, and successful year ahead!",
        ],
        "01-12": [
          "🔥",
          "National Youth Day · Swami Vivekananda Jayanti",
          '"Arise, awake, and stop not till the goal is reached!"',
        ],
        "01-23": [
          "🫡",
          "Netaji Jayanti · Parakram Diwas",
          "Remembering Netaji Subhas Chandra Bose's courage and dedication.",
        ],
        "01-26": [
          "🇮🇳",
          "Happy Republic Day!",
          "Wishing you a proud and joyful Projatontro Dibos!",
        ],
        "08-15": [
          "🇮🇳",
          "Happy Independence Day!",
          "Wishing you a proud and bright Swadhinota Dibos!",
        ],
        "09-05": [
          "📚",
          "Happy Teachers' Day!",
          "Celebrating learning, guidance, and hard work at SS Class 2.0!",
        ],
        "10-02": [
          "🕊️",
          "Gandhi Jayanti",
          "Remembering Mahatma Gandhi's values of truth, peace, and perseverance.",
        ],
        "11-14": [
          "🌟",
          "Happy Children's Day!",
          "Wishing all our students curiosity, joy, and bright success!",
        ],
      };
      function holidayCard() {
        var e = new Date(),
          t =
            ("0" + (e.getMonth() + 1)).slice(-2) +
            "-" +
            ("0" + e.getDate()).slice(-2),
          n = HOLIDAYS[t];
        if (!n) return "";
        var i = me && me.name ? String(me.name).split(/\s+/)[0] : "";
        return (
          '<div class="c" style="margin-bottom:10px;border-left:4px solid var(--ok);background:linear-gradient(135deg,rgba(47,107,79,.12),rgba(176,141,76,.10));text-align:center;padding:16px"><div style="font-size:1.8rem;margin-bottom:4px">' +
          n[0] +
          '</div><h3 style="margin:0 0 4px">' +
          n[1] +
          '</h3><p class="mu" style="margin:0">' +
          (i && !isT ? "Dear " + esc(i) + ", " : "") +
          n[2] +
          "</p></div>"
        );
      }
      function isBday(e) {
        if (!e || !e.dob || e.dob.length < 10) return !1;
        var t = new Date(),
          n = ("0" + (t.getMonth() + 1)).slice(-2),
          i = ("0" + t.getDate()).slice(-2);
        return e.dob.slice(5, 10) === n + "-" + i;
      }
      function bdayCard() {
        if (isT) {
          var e = S.students.filter(isBday);
          return e.length
            ? '<div class="c" style="margin-bottom:10px;border-left:4px solid var(--g2);background:linear-gradient(135deg,rgba(176,141,76,.14),transparent)"><b>🎂 Today\'s Birthdays (' +
                e.length +
                ')</b><div class="mu" style="margin-top:4px">' +
                e
                  .map(function (e) {
                    return esc(e.name) + " (Class " + esc(e.cls) + ")";
                  })
                  .join(" · ") +
                "</div></div>"
            : "";
        }
        return me && isBday(me)
          ? '<div class="c" style="margin-bottom:10px;border-left:4px solid var(--g2);background:linear-gradient(135deg,rgba(176,141,76,.18),rgba(47,107,79,.08));text-align:center;padding:18px"><div style="font-size:2rem;margin-bottom:4px">🎂🎉</div><h2 style="margin:0 0 6px">Happy Birthday, ' +
              esc(String(me.name || "Student").split(/\s+/)[0]) +
              '!</h2><p class="mu" style="margin:0">Wishing you a wonderful year ahead filled with learning, success, and happiness — from SS Class 2.0!</p></div>'
          : "";
      }
      function myAccountCard() {
        if (isT || !me) return "";
        var e = CLASSES.map(function (e) {
          return (
            '<option value="' +
            e +
            '"' +
            (me.cls === e ? " selected" : "") +
            ">Class " +
            e +
            "</option>"
          );
        }).join("");
        return (
          '<div class="c" style="margin-top:10px"><details id="acc_det"><summary><b>⚙️ Account &amp; Profile</b>' +
          (me.dob ? "" : ' <span class="t-chip due">Add Birthday 🎂</span>') +
          '</summary><div class="row" style="margin:10px 0;gap:12px">' +
          stuAv(me) +
          '<div style="flex:1"><b>Profile Picture</b><br><span class="mu">Visible to you &amp; teacher</span></div><input id="mp_photo" type="file" accept="image/*" class="hide" onchange="uploadMyPhoto(this)"><button type="button" class="s" style="min-height:38px;padding:6px 12px" onclick="$(\'mp_photo\').click()">' +
          (me.photo ? "Change" : "Upload") +
          ' 📷</button></div><label class="t-lb">Full Name</label><input id="mp_name" value="' +
          qa(me.name || "") +
          '" placeholder="Your full name"><label class="t-lb">Class (ask teacher to change)</label><select id="mp_cls" disabled>' +
          e +
          '</select><label class="t-lb">Birthday (for automatic birthday wishes 🎂)</label><input id="mp_dob" type="date" value="' +
          qa(me.dob || "") +
          '"><label class="t-lb">Phone Number (10 digits)</label><input id="mp_ph" type="tel" value="' +
          qa(me.ph || "") +
          '" placeholder="10 digit phone"><label class="t-lb">School Name (optional)</label><input id="mp_school" value="' +
          qa(me.school || "") +
          '" placeholder="Your school name"><label class="t-lb">Address (optional)</label><input id="mp_addr" value="' +
          qa(me.addr || "") +
          '" placeholder="Village / City"><button style="width:100%;margin-top:10px" onclick="saveMyProfile()">Save Profile</button><div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)"><b>Change password</b><input id="np1" type="password" placeholder="New password (at least 6 characters)"><input id="np2" type="password" placeholder="Type it again"><button class="s" style="width:100%;margin-top:8px" onclick="changeMyPw()">Save new password</button></div></details></div>'
        );
      }
      async function saveMyProfile() {
        var e = $("mp_name").value.trim(),
          t = $("mp_cls").value || me.cls,
          n = $("mp_dob").value.trim(),
          i = $("mp_ph").value.replace(/\D/g, ""),
          a = $("mp_school").value.trim(),
          s = $("mp_addr").value.trim();
        if (e)
          if (i && i.length < 10) alert("Enter a 10-digit phone number");
          else {
            i && (i = i.slice(-10));
            var o = {
              name: e,
              dob: n,
              ph: i,
              wa: i ? "91" + i : me.wa || "",
              school: a,
              addr: s,
            };
            n && /^\d{4}-\d{2}-\d{2}$/.test(n) && (o.byear = n.slice(0, 4));
            var r = t !== me.cls;
            try {
              if (
                (await fs.collection("students").doc(me._id).update(o),
                Object.assign(me, o),
                r && auth.currentUser)
              ) {
                try {
                  localStorage.removeItem("ss_cache_" + me._id);
                } catch (x) {}
                return (
                  stopAll(),
                  void loadStudentAccount(auth.currentUser, me._id)
                );
              }
              (render(),
                toast(
                  isBday(me)
                    ? "🎂 Happy Birthday! Profile saved!"
                    : "Profile updated ✓",
                ));
            } catch (e) {
              alert("Could not save profile: " + (e.message || ""));
            }
          }
        else alert("Name cannot be empty");
      }
      function pwCard() {
        return '<div class="c" style="margin-top:10px"><details><summary><b>Change password</b></summary><input id="np1" type="password" placeholder="New password (at least 6 characters)"><input id="np2" type="password" placeholder="Type it again"><button style="width:100%;margin-top:8px" onclick="changeMyPw()">Save new password</button></details></div>';
      }
      async function changeMyPw() {
        var e = $("np1").value,
          t = $("np2").value;
        if (e.length < 6) alert("Password needs at least 6 characters");
        else if (e === t) {
          try {
            await auth.currentUser.updatePassword(e);
          } catch (e) {
            return void alert(
              e && "auth/requires-recent-login" === e.code
                ? "For security, log out, log in again, then change your password."
                : "Could not change password. Check your internet and try again.",
            );
          }
          try {
            (await fs.collection("secrets").doc(me._id).update({ pw: e }),
              await fs
                .collection("students")
                .doc(me._id)
                .update({ pwChanged: !0 }),
              alert("Password changed. Use the new one next time you log in."));
          } catch (e) {
            alert(
              "Your password was changed. Use the new one next time you log in. Your teacher could not be updated, so tell them the new password.",
            );
          }
        } else alert("The two passwords do not match");
      }
      var matKind = null,
        matSub = "",
        MATK = {
          hand: "Handwritten notes",
          typed: "Typed notes",
          other: "Question papers & tests",
        };
      function matKindOf(e) {
        var t = String(e.type || "");
        return "Handwritten notes" === t
          ? "hand"
          : "Typed notes" !== t && "Notes" !== t && t
            ? "other"
            : "typed";
      }
      function setMat(e) {
        (e && !matKind && pushNav(),
          (matKind = e),
          (matSub = ""),
          render(),
          window.scrollTo(0, 0));
      }
      function setSub(e) {
        ((matSub = e), render());
      }
      function matForm() {
        var e = "hand" === matKind ? 0 : "other" === matKind ? 2 : 1;
        return form(
          "Add Material",
          [
            ["subject", "Subject", "text", "Physics"],
            ["title", "Title"],
            ["link", "PDF / Drive link, or upload below"],
          ],
          "mat",
          '<label class="t-lb">Type</label><select id="f_type">' +
            ["Handwritten notes", "Typed notes", "Question Paper", "Test"]
              .map(function (t, n) {
                return (
                  "<option" +
                  (n === e ? " selected" : "") +
                  ">" +
                  t +
                  "</option>"
                );
              })
              .join("") +
            '</select><label class="t-lb">Access type</label><select id="f_tier"><option value="free">🥉 Free (All students)</option><option value="plus">🥈 Plus (Coaching students)</option><option value="premium">🏅 Premium (Fee-cleared students)</option>' +
            (isEliteOn()
              ? '<option value="elite">🎖️ Elite (Elite members only)</option>'
              : "") +
            '</select><div class="mu" style="margin-top:8px">Or upload a file from this device (PDF or photo)</div><input id="f_file" type="file" accept=".pdf,image/*,video/*"><div id="f_prog" class="mu"></div>',
        );
      }
      var matCls = "";
      function setMatCls(e) {
        (e && !matCls && pushNav(),
          (matCls = e),
          (matKind = null),
          (matSub = ""),
          render(),
          window.scrollTo(0, 0));
      }
      function matView() {
        var e = isT ? matForm() + premSwitchCard() : "";
        if (isT && !matCls)
          return (
            e +
            '<div class="t-sech"><span>Select Class</span></div><div class="grid">' +
            CLASSES.map(function (e) {
              var t = S.mat.filter(function (t) {
                return t.cls === e;
              }).length;
              return tile(
                "mat",
                "Class " + e,
                t + (1 === t ? " file" : " files"),
                !1,
                "setMatCls('" + e + "')",
              );
            }).join("") +
            "</div>"
          );
        var t = mine(S.mat).filter(function (e) {
          return (
            (isT || (!e.hidden && ("elite" !== recTierOf(e) || isEliteOn()))) &&
            (!isT || e.cls === matCls)
          );
        });
        if (!matKind) {
          isT &&
            (e +=
              '<button class="t-back" onclick="setMatCls(\'\')">‹ All Classes</button>');
          var n = { hand: 0, typed: 0, other: 0 };
          return (
            t.forEach(function (e) {
              n[matKindOf(e)]++;
            }),
            (e +=
              '<div class="t-sech"><span>' +
              (isT
                ? "Class " + esc(matCls) + " · Material"
                : "Study material") +
              '</span></div><div class="grid">' +
              tile(
                "hand",
                "Handwritten notes",
                n.hand + (1 === n.hand ? " file" : " files"),
                !1,
                "setMat('hand')",
              ) +
              tile(
                "typed",
                "Typed notes",
                n.typed + (1 === n.typed ? " file" : " files"),
                !1,
                "setMat('typed')",
              ) +
              "</div>"),
            (n.other || isT) &&
              (e +=
                '<div class="c srow" style="margin-top:12px" onclick="setMat(\'other\')"><div class="si"><b>Question papers &amp; tests</b><span class="mu">' +
                n.other +
                (1 === n.other ? " file" : " files") +
                '</span></div><span class="mu">›</span></div>'),
            e
          );
        }
        var i = t.filter(function (e) {
            return matKindOf(e) === matKind;
          }),
          a = [];
        (i.forEach(function (e) {
          var t = e.subject || "Other";
          a.indexOf(t) < 0 && a.push(t);
        }),
          a.sort(),
          (e +=
            '<button class="t-back" onclick="setMat(null)">‹ ' +
            (isT ? "Class " + esc(matCls) : "Study material") +
            '</button><div style="margin:4px 2px 6px"><h2 style="margin:0">' +
            MATK[matKind] +
            '</h2><span class="mu">' +
            (isT ? "Class " + esc(matCls) + " · " : "") +
            i.length +
            (1 === i.length ? " file" : " files") +
            "</span></div>"));
        var s =
          !isT &&
          i.some(function (e) {
            return isBm(e._id);
          });
        ((a.length > 1 || s) &&
          (e +=
            '<div class="t-chips">' +
            [""]
              .concat(a)
              .concat(s ? ["__BM__"] : [])
              .map(function (e) {
                return (
                  '<button type="button" class="' +
                  (matSub === e ? "on" : "") +
                  '" data-sub="' +
                  qa(e) +
                  '" onclick="setSub(this.dataset.sub)">' +
                  ("__BM__" === e ? "★ Saved" : e ? esc(e) : "All") +
                  "</button>"
                );
              })
              .join("") +
            "</div>"),
          (e += progressBar(i, "mat")));
        var o = sorted(
            i.filter(function (e) {
              return (
                !matSub ||
                ("__BM__" === matSub
                  ? isBm(e._id)
                  : (e.subject || "Other") === matSub)
              );
            }),
            "subject",
            1,
          ),
          r = isT ? 0 : dueOf(me);
        return (
          e +
          (o.length
            ? o
                .map(function (e) {
                  var t = recTierOf(e),
                    n = !canAccessTier(t, me),
                    i =
                      '<span class="t-chip ' +
                      ("elite" === t
                        ? "elite"
                        : "premium" === t
                          ? "prem"
                          : "plus" === t
                            ? "plus"
                            : "free") +
                      '" style="margin-left:6px">' +
                      (n ? "🔒 " : tierBadge(t) + " ") +
                      tierName(t) +
                      "</span>" +
                      (e.hidden
                        ? ' <span class="t-chip due">Hidden</span>'
                        : "") +
                      (isDone(e._id)
                        ? ' <span class="t-chip ok">✓ Read</span>'
                        : ""),
                    a =
                      "elite" === t
                        ? "Elite membership required"
                        : me && "free" === me.tier
                          ? "Coaching members only"
                          : "Clear dues to unlock",
                    s =
                      "elite" === t
                        ? '<button class="s" onclick="go(\'fee\')">Unlock Elite 🎖️</button>'
                        : me && "free" === me.tier
                          ? '<span class="mu">Coaching only</span>'
                          : '<button class="s" onclick="openPay()">Clear ₹' +
                            inr(r) +
                            " due</button>",
                    o = (
                      isEliteOn()
                        ? {
                            free: "plus",
                            plus: "premium",
                            premium: "elite",
                            elite: "free",
                          }
                        : {
                            free: "plus",
                            plus: "premium",
                            premium: "free",
                            elite: "free",
                          }
                    )[t],
                    l = isT ? "" : offBtnHtml("mat", e),
                    c = n
                      ? s
                      : bmBtn(e._id, "mat") +
                        "<button onclick=\"openMat('" +
                        e._id +
                        "')\">Open</button>" +
                        l +
                        (isT
                          ? "<button class=\"s\" onclick=\"toggleTier('mat','" +
                            e.cls +
                            "','" +
                            e._id +
                            "','" +
                            t +
                            "')\">→ " +
                            tierBadge(o) +
                            " " +
                            tierName(o) +
                            "</button><button class=\"s\" onclick=\"toggleHide('mat','" +
                            e.cls +
                            "','" +
                            e._id +
                            "'," +
                            !e.hidden +
                            ')">' +
                            (e.hidden ? "Show" : "Hide") +
                            "</button>"
                          : "") +
                        delBtn("mat", e);
                  return (
                    '<div class="c" style="margin-top:8px"><div><b>' +
                    esc(e.title) +
                    "</b>" +
                    i +
                    '<br><span class="mu">' +
                    esc(e.subject) +
                    ("other" === matKind ? " · " + esc(e.type || "") : "") +
                    " · Class " +
                    esc(e.cls) +
                    (n ? " · " + a : "") +
                    '</span></div><div class="card-acts">' +
                    c +
                    "</div></div>"
                  );
                })
                .join("")
            : emptyBox(
                "📚",
                "Nothing here yet",
                isT
                  ? "Tap Add Material above to upload PDFs or notes."
                  : "No files in this section yet.",
              ))
        );
      }
      var spSub = "mindmap";
      function setSpSub(e) {
        ((spSub = e), render());
      }
      async function openSpecial(e) {
        var t = S.special.find(function (t) {
          return t._id === e;
        });
        t &&
          (isT || "elite" === tierOfStu(me)
            ? await openInViewer(t.title, t.link, t.file, t._id)
            : alert("Elite membership required"));
      }
      function specialView() {
        var e = [
            ["mindmap", "🧠 Mind Map"],
            ["books", "📚 Book Library"],
            ["sheet", "📐 Formula Sheet"],
          ],
          t = '<button class="t-back" onclick="go(\'home\')">‹ Home</button>';
        if (
          ((t +=
            '<div class="t-sech"><span>🎖️ Special Section</span><span class="t-chip elite">Elite</span></div>'),
          isT)
        )
          ((t += eliteSwitchCard()),
            (t += form(
              "Add Special Material",
              [
                ["subject", "Subject", "text", "Physics"],
                ["title", "Title"],
                ["link", "PDF / Drive link, or upload below"],
              ],
              "special",
              '<label class="t-lb">Subsection</label><select id="f_sub">' +
                e
                  .map(function (e) {
                    return (
                      '<option value="' +
                      e[0] +
                      '"' +
                      (spSub === e[0] ? " selected" : "") +
                      ">" +
                      e[1] +
                      "</option>"
                    );
                  })
                  .join("") +
                '</select><div class="mu" style="margin-top:8px">Or upload a file from this device (PDF or photo)</div><input id="f_file" type="file" accept=".pdf,image/*"><div id="f_prog" class="mu"></div>',
            )));
        else {
          if (!isEliteOn())
            return (
              t +
              emptyBox(
                "🎖️",
                "Special Section unavailable",
                "Your teacher has temporarily turned off Elite membership.",
              )
            );
          if ("elite" !== tierOfStu(me))
            return (
              t +
              '<div class="c" style="border-left:4px solid #6b21a8"><b>🎖️ Unlock Elite Special Section</b><p class="mu" style="margin:6px 0 12px">Get exclusive access to <b>Mind Maps</b>, <b>Book Library</b>, and <b>Formula Sheets</b> along with all Elite notes &amp; videos.</p>' +
              ("free" === me.tier
                ? '<p class="mu">Join coaching first to become eligible for Elite membership.</p>'
                : dueOf(me) > 0
                  ? '<p class="mu" style="margin:0 0 10px">Clear your regular dues first, or tick <b>Add Elite</b> while paying your dues.</p><button onclick="openPay()">Pay Dues + Elite</button>'
                  : "<button onclick=\"go('fee')\">Upgrade to Elite (₹" +
                    inr(eliteFeeAmt()) +
                    "/mo)</button>") +
              "</div>"
            );
        }
        var n = mine(S.special).filter(function (e) {
          return isT || !e.hidden;
        });
        t +=
          '<div class="t-chips">' +
          e
            .map(function (e) {
              var t = n.filter(function (t) {
                return (t.sub || "mindmap") === e[0];
              }).length;
              return (
                '<button type="button" class="' +
                (spSub === e[0] ? "on" : "") +
                '" onclick="setSpSub(\'' +
                e[0] +
                "')\">" +
                e[1] +
                " (" +
                t +
                ")</button>"
              );
            })
            .join("") +
          "</div>";
        var i = sorted(
          n.filter(function (e) {
            return (e.sub || "mindmap") === spSub;
          }),
          "ts",
          -1,
        );
        return (
          t +
          (i.length
            ? i
                .map(function (e) {
                  return (
                    '<div class="c" style="margin-top:8px"><div><b>' +
                    esc(e.title) +
                    "</b>" +
                    (e.hidden
                      ? ' <span class="t-chip due">Hidden</span>'
                      : "") +
                    (isOff(e._id)
                      ? ' <span class="t-chip ok">📥 Saved</span>'
                      : "") +
                    '<br><span class="mu">' +
                    esc(e.subject) +
                    " · Class " +
                    esc(e.cls) +
                    '</span></div><div class="card-acts"><button onclick="openSpecial(\'' +
                    e._id +
                    "')\">Open</button>" +
                    (isT
                      ? "<button class=\"s\" onclick=\"toggleHide('special','" +
                        e.cls +
                        "','" +
                        e._id +
                        "'," +
                        !e.hidden +
                        ')">' +
                        (e.hidden ? "Show" : "Hide") +
                        "</button>" +
                        delBtn("special", e)
                      : offBtnHtml("special", e)) +
                    "</div></div>"
                  );
                })
                .join("")
            : emptyBox(
                "✨",
                "Nothing in this subsection yet",
                isT
                  ? "Use Add Special Material above to upload Mind Maps, Books, or Formula Sheets."
                  : "Your teacher will add items here soon.",
              ))
        );
      }
      function recTierOf(e) {
        return normTier(e.tier);
      }
      function setRecTier(e) {
        ((recTier = e), render());
      }
      async function toggleTier(e, t, n, i) {
        var a =
          (isEliteOn()
            ? { free: "plus", plus: "premium", premium: "elite", elite: "free" }
            : {
                free: "plus",
                plus: "premium",
                premium: "free",
                elite: "free",
              })[normTier(i)] || "free";
        try {
          await fs
            .collection("classes")
            .doc(t)
            .collection(e)
            .doc(n)
            .update({ tier: a });
        } catch (e) {
          alert("Could not update");
        }
      }
      async function toggleHide(e, t, n, i) {
        try {
          await fs
            .collection("classes")
            .doc(t)
            .collection(e)
            .doc(n)
            .update({ hidden: !!i });
        } catch (e) {
          alert("Could not update");
        }
      }
      async function toggleRecTier(e, t, n) {
        var i = "premium" === n ? "free" : "premium";
        try {
          await fs
            .collection("classes")
            .doc(e)
            .collection("rec")
            .doc(t)
            .update({ tier: i });
        } catch (e) {
          alert("Could not update");
        }
      }
      function recView() {
        var e = "";
        (isT &&
          (e +=
            '<div class="c row" style="margin-bottom:10px;border-left:4px solid var(--ac)"><div><b>🎬 Record Lecture with Pentab &amp; Mic</b><br><span class="mu">Record offline without going live &amp; auto-save here</span></div><button onclick="openLiveBoard(CLASSES[0],true)">Record</button></div>'),
          isT &&
            (e += form(
              "Add Recording",
              [
                ["title", "Title"],
                ["link", "Video link (YouTube/Drive), or upload below"],
              ],
              "rec",
              '<label class="t-lb">Access type</label><select id="f_tier"><option value="free">🥉 Free (All students)</option><option value="plus">🥈 Plus (Coaching students)</option><option value="premium">🏅 Premium (Fee-cleared students)</option>' +
                (isEliteOn()
                  ? '<option value="elite">🎖️ Elite (Elite members only)</option>'
                  : "") +
                '</select><div class="mu" style="margin-top:8px">Or upload a file from this device</div><input id="f_file" type="file" accept="video/*"><div id="f_prog" class="mu"></div>',
            )),
          (e += premSwitchCard()));
        var t = sorted(
            mine(S.rec).filter(function (e) {
              return (
                isT || (!e.hidden && ("elite" !== recTierOf(e) || isEliteOn()))
              );
            }),
            "ts",
            -1,
          ),
          n = [
            ["", "All"],
            ["free", "🥉 Free"],
            ["plus", "🥈 Plus"],
            ["premium", "🏅 Premium"],
          ];
        return (
          (isT || isEliteOn()) && n.push(["elite", "🎖️ Elite"]),
          n.push(["bm", "★ Saved"]),
          (e +=
            '<div class="t-chips">' +
            n
              .map(function (e) {
                return (
                  '<button type="button" class="' +
                  (recTier === e[0] ? "on" : "") +
                  '" onclick="setRecTier(\'' +
                  e[0] +
                  "')\">" +
                  e[1] +
                  "</button>"
                );
              })
              .join("") +
            "</div>"),
          (e += progressBar(t, "rec")) +
            '<div class="t-sbox"><input type="search" placeholder="Search recordings..." value="' +
            qa(recQ) +
            '" oninput="recQ=this.value;renderRecList()"></div><div id="reclist">' +
            recRows() +
            "</div>"
        );
      }
      var recQ = "";
      function renderRecList() {
        var e = $("reclist");
        e && (e.innerHTML = recRows());
      }
      async function shareRecYt(e, t) {
        if (e && "#" !== e) {
          try {
            toast("Preparing video for YouTube...");
            var n = await fetch(e),
              i = await n.blob(),
              a = new File([i], (t || "SS-Class") + ".webm", {
                type: i.type || "video/webm",
              });
            if (navigator.canShare && navigator.canShare({ files: [a] }))
              return void (await navigator.share({ files: [a], title: t }));
            var s = document.createElement("a");
            ((s.href = URL.createObjectURL(i)),
              (s.download = a.name),
              s.click());
          } catch (e) {}
          window.open("https://studio.youtube.com", "_blank", "noopener,noreferrer");
        } else window.open("https://studio.youtube.com", "_blank", "noopener,noreferrer");
      }
      function recRows() {
        var e = sorted(
            mine(S.rec).filter(function (e) {
              return (
                isT || (!e.hidden && ("elite" !== recTierOf(e) || isEliteOn()))
              );
            }),
            "ts",
            -1,
          ),
          t = recQ.trim().toLowerCase(),
          n = e.filter(function (e) {
            return (
              (!recTier ||
                ("bm" === recTier ? isBm(e._id) : recTierOf(e) === recTier)) &&
              (!t ||
                String(e.title || "")
                  .toLowerCase()
                  .indexOf(t) > -1)
            );
          }),
          i = isT ? 0 : dueOf(me);
        return n.length
          ? n
              .map(function (e) {
                var t,
                  n = recTierOf(e),
                  a = !canAccessTier(n, me),
                  s =
                    "elite" === n
                      ? "elite"
                      : "premium" === n
                        ? "prem"
                        : "plus" === n
                          ? "plus"
                          : "free",
                  o = isDone(e._id)
                    ? '<span class="t-chip ok" style="margin-left:6px">✓ Watched</span>'
                    : "",
                  r =
                    '<span class="t-chip ' +
                    s +
                    '" style="margin-left:6px">' +
                    (a ? "🔒 " : tierBadge(n) + " ") +
                    tierName(n) +
                    "</span>" +
                    (e.hidden
                      ? ' <span class="t-chip due">Hidden</span>'
                      : "") +
                    o,
                  l =
                    "elite" === n
                      ? "Elite membership required"
                      : me && "free" === me.tier
                        ? "Coaching members only"
                        : "Clear dues to unlock";
                if (a)
                  t =
                    "elite" === n
                      ? '<button class="s" onclick="go(\'fee\')">Unlock Elite 🎖️</button>'
                      : me && "free" === me.tier
                        ? '<span class="mu">Coaching only</span>'
                        : '<button class="s" onclick="openPay()">Clear ₹' +
                          inr(i) +
                          " due</button>";
                else {
                  t =
                    bmBtn(e._id, "rec") +
                    "<button onclick=\"openRec('" +
                    e._id +
                    "')\">Watch</button>" +
                    (isT ? "" : offBtnHtml("rec", e));
                  var c = (
                    isEliteOn()
                      ? {
                          free: "plus",
                          plus: "premium",
                          premium: "elite",
                          elite: "free",
                        }
                      : {
                          free: "plus",
                          plus: "premium",
                          premium: "free",
                          elite: "free",
                        }
                  )[n];
                  isT &&
                    (t +=
                      ' <button class="s" onclick="shareRecYt(\'' +
                      qa(safe(e.link)) +
                      "','" +
                      qa(e.title) +
                      "')\">📺 YT</button><button class=\"s\" onclick=\"toggleTier('rec','" +
                      e.cls +
                      "','" +
                      e._id +
                      "','" +
                      n +
                      "')\">→ " +
                      tierBadge(c) +
                      " " +
                      tierName(c) +
                      "</button><button class=\"s\" onclick=\"toggleHide('rec','" +
                      e.cls +
                      "','" +
                      e._id +
                      "'," +
                      !e.hidden +
                      ')">' +
                      (e.hidden ? "Show" : "Hide") +
                      "</button> " +
                      delBtn("rec", e));
                }
                return (
                  '<div class="c" style="margin-top:8px"><div><b>' +
                  esc(e.title) +
                  "</b>" +
                  r +
                  '<br><span class="mu">Class ' +
                  esc(e.cls) +
                  (e.dur ? " · ⏱ " + fmtDur(e.dur) : "") +
                  (a ? " · " + l : "") +
                  '</span></div><div class="card-acts">' +
                  t +
                  "</div></div>"
                );
              })
              .join("")
          : emptyBox(
              "🎬",
              "No recordings found",
              t
                ? "Try another search word."
                : "Your teacher will add recorded lectures here.",
            );
      }
      var _vOpen = !1;
      function ytId(e) {
        var t = String(e || "").match(
          /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
        );
        return t ? t[1] : "";
      }
      function gdId(e) {
        var t = String(e || "").match(
          /drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]+)/,
        );
        return t ? t[1] : "";
      }
      function setWatermark() {
        var e = $("vwm");
        e && (e.innerHTML = "");
      }
      function openViewerShell(e) {
        (pushNav(),
          (_vOpen = !0),
          ($("vtitle").textContent = e || "Viewer"),
          ($("vstage").innerHTML = '<p class="mu">Loading...</p>'),
          setWatermark(),
          $("viewer").classList.remove("shielded"),
          $("viewer").classList.add("on"));
      }
      var _vBlobUrl = null;
      function closeViewer() {
        if (
          ((_vOpen = !1),
          $("viewer").classList.remove("on", "shielded"),
          ($("vstage").innerHTML = ""),
          _vBlobUrl)
        ) {
          try {
            URL.revokeObjectURL(_vBlobUrl);
          } catch (e) {}
          _vBlobUrl = null;
        }
      }
      function shieldViewer() {
        _vOpen && $("viewer").classList.add("shielded");
      }
      function unshieldViewer() {
        $("viewer").classList.remove("shielded");
      }
      function isBm(e) {
        return (
          !isT &&
          S.progress.some(function (t) {
            return t.itemId === e && t.bm;
          })
        );
      }
      function toggleBm(e, t) {
        if (!isT && me) {
          var n = isBm(e);
          fs.collection("progress")
            .doc(me._id + "_" + e)
            .set(
              { sid: me._id, itemId: e, kind: t, bm: !n, ts: Date.now() },
              { merge: !0 },
            )
            .catch(function () {});
        }
      }
      function bmBtn(e, t) {
        return isT
          ? ""
          : '<button class="s bm-btn' +
              (isBm(e) ? " on" : "") +
              '" title="Bookmark" onclick="toggleBm(\'' +
              e +
              "','" +
              t +
              "')\">" +
              (isBm(e) ? "★" : "☆") +
              "</button> ";
      }
      function markDone(e, t) {
        !isT &&
          me &&
          fs
            .collection("progress")
            .doc(me._id + "_" + e)
            .set(
              { sid: me._id, itemId: e, kind: t, ts: Date.now() },
              { merge: !0 },
            )
            .catch(function () {});
      }
      function isDone(e) {
        return (
          !isT &&
          S.progress.some(function (t) {
            return t.itemId === e;
          })
        );
      }
      function progressBar(e, t) {
        if (isT || !e.length) return "";
        var n = e.filter(function (e) {
          return isDone(e._id);
        }).length;
        return (
          '<div class="c" style="margin-bottom:8px"><div class="row"><b>Your progress</b><span class="mu">' +
          n +
          " of " +
          e.length +
          " " +
          ("rec" === t ? "watched" : "completed") +
          '</span></div><div class="t-pbar"><i style="width:' +
          Math.round((n / e.length) * 100) +
          '%"></i></div></div>'
        );
      }
      (document.addEventListener("visibilitychange", function () {
        _vOpen && document.hidden && shieldViewer();
      }),
        window.addEventListener("blur", function () {
          _vOpen && shieldViewer();
        }),
        document.addEventListener("keydown", function (e) {
          if (_vOpen) {
            var t = e.key || "";
            ("PrintScreen" === t ||
              ((e.ctrlKey || e.metaKey) && /^[spuSPU]$/.test(t)) ||
              (e.metaKey && e.shiftKey && /^[345]$/.test(t)) ||
              "F12" === t) &&
              (e.preventDefault(), shieldViewer());
          }
        }),
        document.addEventListener("keyup", function (e) {
          _vOpen && "PrintScreen" === e.key && shieldViewer();
        }));
      var offMap = {};
      function offDb() {
        return new Promise(function (e, t) {
          if (window.indexedDB) {
            var n = indexedDB.open("ss_offline_v1", 1);
            ((n.onupgradeneeded = function () {
              var e = n.result;
              e.objectStoreNames.contains("files") ||
                e.createObjectStore("files", { keyPath: "id" });
            }),
              (n.onsuccess = function () {
                e(n.result);
              }),
              (n.onerror = function () {
                t(n.error);
              }));
          } else t(new Error("Offline storage not supported"));
        });
      }
      async function loadOffIndex() {
        try {
          var e = (await offDb())
            .transaction("files", "readonly")
            .objectStore("files")
            .getAll();
          e.onsuccess = function () {
            ((offMap = {}),
              (e.result || []).forEach(function (e) {
                offMap[e.id] = {
                  id: e.id,
                  kind: e.kind,
                  title: e.title,
                  sub: e.sub,
                  mime: e.mime,
                  cls: e.cls,
                  size: e.size,
                  ts: e.ts,
                };
              }),
              me && softRender());
          };
        } catch (e) {}
      }
      function isOff(e) {
        return !!offMap[e];
      }
      function fmtBytes(e) {
        return (e = +e || 0) < 1024
          ? e + " B"
          : e < 1048576
            ? Math.round(e / 1024) + " KB"
            : (e / 1048576).toFixed(1) + " MB";
      }
      function canSaveOff(e) {
        var t = safe(e.link);
        return "#" !== t && !ytId(t) && !gdId(t);
      }
      function offBtnHtml(e, t) {
        return canSaveOff(t)
          ? isOff(t._id)
            ? '<button class="s" onclick="delOffline(\'' +
              t._id +
              "')\">✓ Saved (Remove)</button>"
            : '<button class="s" id="off_btn_' +
              t._id +
              '" onclick="saveOffline(\'' +
              e +
              "','" +
              t._id +
              "')\">📥 Save Offline</button>"
          : "";
      }
      async function getOfflineBlob(e) {
        try {
          var t = await offDb();
          return await new Promise(function (n) {
            var i = t
              .transaction("files", "readonly")
              .objectStore("files")
              .get(e);
            ((i.onsuccess = function () {
              n(i.result || null);
            }),
              (i.onerror = function () {
                n(null);
              }));
          });
        } catch (e) {
          return null;
        }
      }
      async function saveOffline(e, t) {
        var n = (S[e] || []).find(function (e) {
          return e._id === t;
        });
        if (n)
          if (
            isT ||
            ("special" === e
              ? "elite" === tierOfStu(me)
              : canAccessTier(recTierOf(n), me))
          ) {
            var i = safe(n.link);
            if ("#" === i || ytId(i) || gdId(i))
              alert(
                "YouTube/Drive links require internet. Uploaded PDFs & videos can be saved offline.",
              );
            else {
              var a = $("off_btn_" + t);
              a && ((a.disabled = !0), (a.textContent = "Saving..."));
              try {
                var s = await fetch(i);
                if (!s.ok)
                  throw new Error("Download failed (" + s.status + ")");
                var o,
                  r = +(s.headers.get("content-length") || 0);
                if (s.body && s.body.getReader && r > 0) {
                  for (var l = s.body.getReader(), c = [], d = 0; ;) {
                    var u = await l.read();
                    if (u.done) break;
                    (c.push(u.value),
                      (d += u.value.length),
                      a &&
                        (a.textContent =
                          "Saving " +
                          Math.min(99, Math.round((d / r) * 100)) +
                          "%"));
                  }
                  o = new Blob(c, {
                    type:
                      s.headers.get("content-type") ||
                      "application/octet-stream",
                  });
                } else o = await s.blob();
                var p = await offDb(),
                  m = {
                    id: n._id,
                    kind: e,
                    title: n.title,
                    sub: n.subject || "",
                    mime: o.type || "",
                    cls: n.cls || "",
                    file: n.file || "",
                    size: o.size || 0,
                    ts: Date.now(),
                    blob: o,
                  };
                (await new Promise(function (e, t) {
                  var n = p.transaction("files", "readwrite");
                  (n.objectStore("files").put(m),
                    (n.oncomplete = e),
                    (n.onerror = function () {
                      t(n.error);
                    }));
                }),
                  (offMap[n._id] = {
                    id: m.id,
                    kind: m.kind,
                    title: m.title,
                    sub: m.sub,
                    mime: m.mime,
                    cls: m.cls,
                    size: m.size,
                    ts: m.ts,
                  }),
                  (/pdf/i.test(m.mime) || /\.pdf(\?|$)/i.test(i)) &&
                    (window.pdfjsLib ||
                      loadScript(
                        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
                      ).catch(function () {}),
                    fetch(
                      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
                    ).catch(function () {})),
                  render(),
                  toast("Saved inside app for offline study 📥"));
              } catch (e) {
                (a && ((a.disabled = !1), (a.textContent = "📥 Save Offline")),
                  alert(
                    "Could not save offline: " +
                      (e.message || "Check internet"),
                  ));
              }
            }
          } else alert("Unlock this item first.");
      }
      async function delOffline(e) {
        try {
          var t = await offDb();
          (await new Promise(function (n, i) {
            var a = t.transaction("files", "readwrite");
            (a.objectStore("files").delete(e),
              (a.oncomplete = n),
              (a.onerror = function () {
                i(a.error);
              }));
          }),
            delete offMap[e],
            render(),
            toast("Removed from offline storage"));
        } catch (e) {
          alert("Could not remove");
        }
      }
      async function openOffline(e) {
        if (!isT && me && me.blocked) alert("Account is blocked");
        else {
          var t = await getOfflineBlob(e);
          t && t.blob
            ? await openInViewer(t.title, "", t.file || t.mime, e, t)
            : alert("Offline file not found");
        }
      }
      function offlineView() {
        var e = '<button class="t-back" onclick="go(\'home\')">‹ Home</button>';
        e +=
          '<div class="t-sech"><span>📥 Offline Saved</span><span class="mu">In-app only</span></div>';
        var t = Object.keys(offMap)
          .map(function (e) {
            return offMap[e];
          })
          .sort(function (e, t) {
            return t.ts - e.ts;
          });
        return t.length
          ? e +
              '<p class="mu" style="margin-top:0">Saved securely inside SS Class 2.0 for offline reading &amp; watching.</p>' +
              t
                .map(function (e) {
                  var t =
                    "rec" === e.kind
                      ? "🎬 Video"
                      : "special" === e.kind
                        ? "🎖️ Special"
                        : "📄 Material";
                  return (
                    '<div class="c" style="margin-top:8px"><div><b>' +
                    esc(e.title) +
                    '</b><br><span class="mu">' +
                    t +
                    (e.sub ? " · " + esc(e.sub) : "") +
                    " · " +
                    fmtBytes(e.size) +
                    '</span></div><div class="card-acts"><button onclick="openOffline(\'' +
                    e.id +
                    "')\">" +
                    ("rec" === e.kind ? "Watch" : "Open") +
                    '</button><button class="s" onclick="delOffline(\'' +
                    e.id +
                    "')\">Remove</button></div></div>"
                  );
                })
                .join("")
          : e +
              emptyBox(
                "📥",
                "No offline files yet",
                'Tap "Save Offline" on any PDF or uploaded video to study without internet. Files stay inside the app only.',
              );
      }
      async function openInViewer(e, t, n, i, a) {
        var s = a || (i ? await getOfflineBlob(i) : null),
          o = s ? URL.createObjectURL(s.blob) : safe(t);
        if (s || "#" !== o) {
          (openViewerShell(e), s && (_vBlobUrl = o));
          var r = $("vstage"),
            l = s ? "" : ytId(o),
            c = s ? "" : gdId(o),
            d = String(n || (s ? s.mime : "") || o).toLowerCase(),
            u = s ? String(s.mime || "").toLowerCase() : "";
          if (l)
            r.innerHTML =
              '<div class="vframe-wrap"><iframe src="https://www.youtube-nocookie.com/embed/' +
              l +
              '?rel=0&modestbranding=1&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>';
          else if (c)
            r.innerHTML =
              '<div class="vframe-wrap doc"><div class="pop-shield"></div><iframe src="https://drive.google.com/file/d/' +
              c +
              '/preview" allow="autoplay"></iframe></div>';
          else if (
            /^video\//.test(u) ||
            /\.(mp4|webm|mov|m4v|mkv)(\?|$)/i.test(d)
          ) {
            r.innerHTML =
              '<video id="v_el" controls autoplay playsinline preload="metadata" controlsList="nodownload noplaybackrate" disablePictureInPicture oncontextmenu="return false" src="' +
              qa(o) +
              '"></video>';
            var p = $("v_el");
            p &&
              p.addEventListener("loadedmetadata", function () {
                (p.duration === 1 / 0 || isNaN(p.duration)) &&
                  (p.pause(),
                  (p.currentTime = 1e7),
                  (p.onseeked = function () {
                    ((p.onseeked = null),
                      (p.currentTime = 0),
                      p.play().catch(function () {}));
                  }));
              });
          } else {
            if (/^image\//.test(u) || /\.(png|jpe?g|webp|gif)(\?|$)/i.test(d)) {
              var m = new Image();
              return (
                s || (m.crossOrigin = "anonymous"),
                (m.onload = function () {
                  if (_vOpen) {
                    var e = document.createElement("canvas");
                    ((e.width = m.naturalWidth),
                      (e.height = m.naturalHeight),
                      e.getContext("2d").drawImage(m, 0, 0),
                      (r.innerHTML = ""),
                      r.appendChild(e));
                  }
                }),
                (m.onerror = function () {
                  _vOpen &&
                    (r.innerHTML =
                      '<img src="' +
                      qa(o) +
                      '" style="max-width:100%;border-radius:12px;pointer-events:none;-webkit-user-drag:none">');
                }),
                void (m.src = o)
              );
            }
            if (
              /pdf/.test(u) ||
              /\.pdf(\?|$)/i.test(d) ||
              /cloudinary\.com/.test(o)
            )
              try {
                (window.pdfjsLib ||
                  (await loadScript(
                    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
                  ),
                  (window.pdfjsLib.GlobalWorkerOptions.workerSrc =
                    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js")),
                  (r.innerHTML = '<p class="mu">Loading pages...</p>'));
                var f = await window.pdfjsLib.getDocument(o).promise;
                if (!_vOpen) return;
                r.innerHTML = "";
                for (var b = 1; b <= f.numPages; b++) {
                  if (!_vOpen) return;
                  var v = await f.getPage(b),
                    h = v.getViewport({ scale: 1.6 }),
                    g = document.createElement("canvas");
                  ((g.width = h.width),
                    (g.height = h.height),
                    r.appendChild(g),
                    await v.render({
                      canvasContext: g.getContext("2d"),
                      viewport: h,
                    }).promise);
                }
                return;
              } catch (e) {}
            r.innerHTML =
              '<div class="vframe-wrap doc"><div class="pop-shield"></div><iframe src="' +
              qa(o) +
              '"></iframe></div>';
          }
        } else alert("Invalid file link");
      }
      async function openRec(e) {
        var t = mine(S.rec).find(function (t) {
          return t._id === e;
        });
        t &&
          (canAccessTier(recTierOf(t), me)
            ? (markDone(t._id, "rec"),
              await openInViewer(t.title, t.link, t.file || "video.mp4", t._id))
            : alert("Unlock this lecture first."));
      }
      async function openMat(e) {
        var t = mine(S.mat).find(function (t) {
          return t._id === e;
        });
        t &&
          (canAccessTier(recTierOf(t), me)
            ? (markDone(t._id, "mat"),
              await openInViewer(t.title, t.link, t.file, t._id))
            : alert("Unlock this material first."));
      }
      function openIdCard() {
        isT ||
          (pushNav(),
          (idCardOpen = !0),
          render(),
          window.scrollTo(0, 0),
          setTimeout(drawIdCard, 20));
      }
      function closeIdCard() {
        ((idCardOpen = !1), render(), window.scrollTo(0, 0));
      }
      function getIdPhoto() {
        try {
          return localStorage.getItem("idphoto_" + me._id) || "";
        } catch (e) {
          return "";
        }
      }
      function setIdPhoto(e) {
        var t = e && e.files && e.files[0];
        if (t) {
          var n = new FileReader();
          ((n.onload = function (e) {
            var t = new Image();
            ((t.onload = function () {
              var e = document.createElement("canvas"),
                n = 256;
              ((e.width = n), (e.height = n));
              var i = e.getContext("2d"),
                a = Math.min(t.width, t.height),
                s = (t.width - a) / 2,
                o = (t.height - a) / 2;
              i.drawImage(t, s, o, a, a, 0, 0, n, n);
              try {
                localStorage.setItem(
                  "idphoto_" + me._id,
                  e.toDataURL("image/jpeg", 0.88),
                );
              } catch (e) {
                return void alert("Could not save photo locally");
              }
              (render(), setTimeout(drawIdCard, 20));
            }),
              (t.src = e.target.result));
          }),
            n.readAsDataURL(t));
        }
      }
      function clearIdPhoto() {
        try {
          localStorage.removeItem("idphoto_" + me._id);
        } catch (e) {}
        (render(), setTimeout(drawIdCard, 20));
      }
      function idCardView() {
        var e = !!getIdPhoto();
        return (
          '<button class="t-back" onclick="closeIdCard()">‹ Home</button><div class="t-sech"><span>Your ID Card</span><span class="mu">SS Class 2.0</span></div><div id="idcard-wrap"><canvas id="idcard-canvas" width="880" height="540"></canvas><input id="idphoto" type="file" accept="image/*" class="hide" onchange="setIdPhoto(this)"><div class="t-two" style="width:100%;max-width:440px"><button class="s" onclick="$(\'idphoto\').click()">' +
          (e ? "Change Photo" : "Add Profile Photo") +
          "</button>" +
          (e
            ? '<button class="s t-danger" onclick="clearIdPhoto()">Remove Photo</button>'
            : '<button onclick="downloadIdCard()">Download PNG</button>') +
          "</div>" +
          (e
            ? '<button style="width:100%;max-width:440px" onclick="downloadIdCard()">Download ID Card (PNG)</button>'
            : "") +
          "</div>"
        );
      }
      function drawIdCard() {
        var e = $("idcard-canvas");
        if (e && me) {
          var t = e.getContext("2d"),
            n = e.width,
            i = e.height;
          ((t.fillStyle = "#fffdf9"),
            t.fillRect(0, 0, n, i),
            (t.fillStyle = "#1f2a44"),
            t.fillRect(0, 0, n, 126),
            (t.fillStyle = "#d8b872"),
            t.fillRect(0, 122, n, 6));
          var a = document.querySelector(".hero .logo");
          if (a && a.complete)
            try {
              t.drawImage(a, 36, 22, 80, 80);
            } catch (e) {}
          ((t.fillStyle = "#fbf7ee"),
            (t.font = "bold 36px Fraunces, Georgia, serif"),
            t.fillText("SS Class 2.0", 134, 66),
            (t.fillStyle = "#d8b872"),
            (t.font = "600 18px Manrope, sans-serif"),
            t.fillText("STUDENT IDENTITY CARD", 134, 98));
          var s = getIdPhoto();
          if (s) {
            var o = new Image();
            ((o.onload = function () {
              d(o);
            }),
              (o.src = s));
          } else d(null);
          var r =
            String(me.name || "")
              .trim()
              .split(/\s+/)[0] || "";
          if (
            ((t.fillStyle = "#1f2430"),
            (t.font = "bold 36px Fraunces, Georgia, serif"),
            t.fillText(r.slice(0, 22), 200, 218),
            (t.fillStyle = "#8a6318"),
            (t.font = "italic 600 22px Fraunces, Georgia, serif"),
            t.fillText("ID: " + me._id + "   ·   Class " + me.cls, 200, 256),
            u("Phone:", String(me.ph || "-"), 304),
            u("Birth Year:", String(me.byear || "-"), 338),
            u("Joined:", fdate(me.ts), 372),
            "function" == typeof qrcode)
          ) {
            var l = qrcode(0, "M");
            (l.addData("SSCLASS:" + me._id + ":" + me.cls), l.make());
            var c = new Image();
            ((c.onload = function () {
              t.drawImage(c, n - 196, 210, 152, 152);
            }),
              (c.src = l.createDataURL(4, 4)));
          }
          ((t.fillStyle = "#efe9dc"),
            t.fillRect(0, i - 68, n, 68),
            (t.fillStyle = "#1f2a44"),
            (t.font = "600 17px Manrope, sans-serif"),
            t.fillText(
              "Learn Live · Learn Anytime   |   Contact: +91 7047719059",
              36,
              i - 28,
            ));
        }
        function d(e) {
          (t.save(),
            t.beginPath(),
            t.arc(110, 258, 60, 0, 2 * Math.PI),
            t.closePath(),
            (t.fillStyle = "#1f2a44"),
            t.fill(),
            t.clip(),
            e
              ? t.drawImage(e, 50, 198, 120, 120)
              : ((t.fillStyle = "#fbf7ee"),
                (t.font = "bold 48px Fraunces, Georgia, serif"),
                (t.textAlign = "center"),
                t.fillText(
                  String(me.name || "?")
                    .trim()
                    .charAt(0)
                    .toUpperCase(),
                  110,
                  275,
                ),
                (t.textAlign = "left")),
            t.restore(),
            t.beginPath(),
            t.arc(110, 258, 60, 0, 2 * Math.PI),
            (t.strokeStyle = "#d8b872"),
            (t.lineWidth = 4.5),
            t.stroke());
        }
        function u(e, n, i) {
          ((t.fillStyle = "#8a6318"),
            (t.font = "italic 600 20px Fraunces, Georgia, serif"),
            t.fillText(e, 200, i));
          var a = t.measureText(e + " ").width;
          ((t.fillStyle = "#1f2430"),
            (t.font = "italic 500 20px Fraunces, Georgia, serif"),
            t.fillText(n, 200 + a, i));
        }
      }
      function downloadIdCard() {
        var e = $("idcard-canvas");
        if (e) {
          var t = document.createElement("a");
          ((t.download = "SS-Class-ID-" + me._id + ".png"),
            (t.href = e.toDataURL("image/png")),
            t.click());
        }
      }
      loadOffIndex();
      var subPage = "";
      function joinLive(e) {
        var t = mine(S.live).find(function (t) {
          return t._id === e;
        });
        if (t) {
          var n = safe(t.link);
          "#" !== n
            ? (!isT &&
                me &&
                fs
                  .collection("attendance")
                  .doc(e + "_" + me._id)
                  .set(
                    {
                      sid: me._id,
                      name: me.name,
                      cls: me.cls,
                      lid: e,
                      title: t.title,
                      month: curM(),
                      ts: Date.now(),
                    },
                    { merge: !0 },
                  )
                  .catch(function () {}),
              window.open(n, "_blank", "noopener"))
            : alert("Invalid meeting link");
        }
      }
      function updateLeaderboard(e, t) {
        fs.collection("results")
          .where("tid", "==", t)
          .get()
          .then(function (n) {
            var i = n.docs
              .map(function (e) {
                return e.data();
              })
              .filter(function (e) {
                return e.cls === this;
              }, e)
              .sort(function (e, t) {
                return t.score / (t.total || 1) - e.score / (e.total || 1);
              })
              .slice(0, 3)
              .map(function (e) {
                return {
                  name:
                    String(e.name || "")
                      .trim()
                      .split(/\s+/)[0] || "Student",
                  score: e.score,
                  total: e.total,
                };
              });
            return fs
              .collection("classes")
              .doc(e)
              .collection("leaderboards")
              .doc(t)
              .set({ tid: t, top: i, ts: Date.now() });
          })
          .catch(function () {});
      }
      function perfCard() {
        if (isT || !S.results.length) return "";
        var e = S.results.slice().sort(function (e, t) {
          return (e.ts || 0) - (t.ts || 0);
        });
        return (
          '<div class="c" style="margin-bottom:10px"><div class="row"><b>📊 Your Performance</b><span class="t-chip ok">Avg ' +
          Math.round(
            e.reduce(function (e, t) {
              return e + (t.score / (t.total || 1)) * 100;
            }, 0) / e.length,
          ) +
          "% · Best " +
          Math.max.apply(
            null,
            e.map(function (e) {
              return Math.round((e.score / (e.total || 1)) * 100);
            }),
          ) +
          '%</span></div><div class="perf-bars">' +
          e
            .slice(-6)
            .map(function (e) {
              var t = Math.round((e.score / (e.total || 1)) * 100);
              return (
                '<div class="perf-bar"><span style="font-weight:700;color:var(--tx)">' +
                t +
                '%</span><i style="height:' +
                Math.max(8, Math.round(0.48 * t)) +
                'px"></i><span>' +
                esc(String(e.title || "Test").slice(0, 8)) +
                "</span></div>"
              );
            })
            .join("") +
          "</div></div>"
        );
      }
      function pinnedNotices() {
        var e = sorted(
          mine(S.notices).filter(function (e) {
            return isT || !e.feeRem || dueOf(me) > 0;
          }),
          "ts",
          -1,
        ).slice(0, 2);
        return e.length
          ? e
              .map(function (e) {
                return (
                  '<div class="c notice-pin" style="margin-bottom:8px"><div class="row"><b>📢 ' +
                  esc(e.title) +
                  '</b><span class="mu">' +
                  esc(fdate(e.ts)) +
                  '</span></div><p style="margin:4px 0 0;font-size:.92rem">' +
                  esc(e.body) +
                  "</p></div>"
                );
              })
              .join("")
          : "";
      }
      function noticeView() {
        var e = '<button class="t-back" onclick="go(\'home\')">‹ Home</button>';
        isT &&
          (e +=
            '<details class="c"><summary><b>Post Notice</b></summary><input id="f_title" placeholder="Notice title"><input id="f_body" placeholder="Message / details">' +
            clsSel(!0) +
            "<button onclick=\"add('notices','title,body')\">Post</button></details>");
        var t = sorted(mine(S.notices), "ts", -1);
        return (
          (e +=
            '<div class="t-sech"><span>Notices (' +
            t.length +
            ")</span></div>") +
          (t.length
            ? t
                .map(function (e) {
                  return (
                    '<div class="c notice-pin" style="margin-top:8px"><div class="row"><div><b>' +
                    esc(e.title) +
                    '</b><br><span class="mu">Class ' +
                    esc(e.cls) +
                    " · " +
                    esc(fdate(e.ts)) +
                    "</span></div>" +
                    delBtn("notices", e) +
                    '</div><p style="margin:8px 0 0">' +
                    esc(e.body) +
                    "</p></div>"
                  );
                })
                .join("")
            : emptyBox(
                "📢",
                "No notices yet",
                isT
                  ? "Tap Post Notice above to share an announcement."
                  : "Important updates will appear here.",
              ))
        );
      }
      function pendHw() {
        return mine(S.hw).filter(function (e) {
          return !S.submissions.some(function (t) {
            return t.hwid === e._id;
          });
        }).length;
      }
      async function addHw() {
        var e = $("hw_t").value.trim(),
          t = $("hw_s").value.trim(),
          n = $("hw_d").value,
          i = $("f_cls").value;
        if (e && t) {
          var a = "",
            s = $("hw_file") ? $("hw_file").files[0] : null;
          if (s)
            try {
              a = await uploadFile(s);
            } catch (e) {
              return void alert("Upload failed: " + (e.message || e));
            }
          try {
            (await fs
              .collection("classes")
              .doc(i)
              .collection("hw")
              .doc("h" + Date.now())
              .set({
                title: e,
                subject: t,
                due: n,
                cls: i,
                link: a,
                ts: Date.now(),
              }),
              ($("hw_t").value = ""),
              ($("hw_s").value = ""),
              alert("Homework added"));
          } catch (e) {
            alert("Could not save");
          }
        } else alert("Write title and subject");
      }
      async function submitHw(e, t) {
        var n = $("sub_f_" + e) ? $("sub_f_" + e).files[0] : null,
          i = $("sub_l_" + e) ? $("sub_l_" + e).value.trim() : "";
        if (n || i) {
          var a = i;
          if (n)
            try {
              a = await uploadFile(n);
            } catch (e) {
              return void alert("Upload failed: " + (e.message || e));
            }
          if (!a || /^https?:\/\//i.test(a))
            try {
              (await fs
                .collection("submissions")
                .doc(e + "_" + me._id)
                .set({
                  hwid: e,
                  sid: me._id,
                  name: me.name,
                  cls: t,
                  link: a,
                  file: n ? n.name : "",
                  ts: Date.now(),
                }),
                alert("Homework submitted!"));
            } catch (e) {
              alert("Could not submit");
            }
          else alert("Link must start with https://");
        } else alert("Upload a photo/PDF or paste a link");
      }
      async function gradeHw(e) {
        var t = $("mk_" + e).value.trim(),
          n = $("rm_" + e).value.trim();
        try {
          (await fs
            .collection("submissions")
            .doc(e)
            .update({ marks: t, remark: n, checkedAt: Date.now() }),
            alert("Saved"));
        } catch (e) {
          alert("Could not save");
        }
      }
      function hwView() {
        var e = '<button class="t-back" onclick="go(\'home\')">‹ Home</button>';
        isT &&
          (e +=
            '<details class="c"><summary><b>＋ Assign Homework</b></summary><input id="hw_s" placeholder="Subject"><input id="hw_t" placeholder="Homework title / instructions"><label class="t-lb">Due date</label><input id="hw_d" type="date">' +
            clsSel() +
            '<div class="mu" style="margin-top:8px">Optional attachment (PDF / photo)</div><input id="hw_file" type="file" accept=".pdf,image/*"><div id="f_prog" class="mu"></div><button style="width:100%;margin-top:8px" onclick="addHw()">Assign</button></details>');
        var t = sorted(mine(S.hw), "ts", -1);
        if (
          ((e +=
            '<div class="t-sech"><span>Homework (' +
            t.length +
            ")</span></div>"),
          !t.length)
        )
          return (
            e +
            emptyBox(
              "📝",
              "No homework yet",
              isT
                ? "Tap Assign Homework above to create an assignment."
                : "You are all caught up!",
            )
          );
        var n = function (e) {
          var t = e.link
            ? '<a href="' +
              qa(safe(e.link)) +
              '" target="_blank" rel="noopener"><button class="s" style="min-height:36px;padding:6px 12px">View sheet</button></a> '
            : "";
          if (isT) {
            var n = S.submissions.filter(function (t) {
              return t.hwid === e._id;
            });
            return (
              '<div class="c" style="margin-top:8px"><div class="row"><div><b>' +
              esc(e.title) +
              '</b><br><span class="mu">' +
              esc(e.subject) +
              " · Class " +
              esc(e.cls) +
              (e.due ? " · Due " + esc(e.due) : "") +
              "</span></div><span>" +
              t +
              delBtn("hw", e) +
              '</span></div><details style="margin-top:8px"><summary class="mu">Submissions (' +
              n.length +
              ")</summary>" +
              (n.length
                ? n
                    .map(function (e) {
                      return (
                        '<div class="t-qv"><div class="row"><b>' +
                        esc(e.name) +
                        " (" +
                        esc(e.sid) +
                        ')</b><a href="' +
                        qa(safe(e.link)) +
                        '" target="_blank" rel="noopener"><button class="s" style="min-height:34px;padding:4px 10px">Open work</button></a></div><div class="t-two" style="margin-top:6px"><input id="mk_' +
                        e._id +
                        '" placeholder="Marks (e.g. 9/10)" value="' +
                        qa(e.marks || "") +
                        '"><input id="rm_' +
                        e._id +
                        '" placeholder="Remark" value="' +
                        qa(e.remark || "") +
                        '"></div><button style="width:100%" onclick="gradeHw(\'' +
                        e._id +
                        "')\">Save feedback</button></div>"
                      );
                    })
                    .join("")
                : '<p class="mu">No submissions yet.</p>') +
              "</details></div>"
            );
          }
          var i = S.submissions.find(function (t) {
            return t.hwid === e._id;
          });
          return (
            '<div class="c" style="margin-top:8px"><div class="row"><div><b>' +
            esc(e.title) +
            "</b>" +
            (i ? ' <span class="t-chip ok">Submitted</span>' : "") +
            '<br><span class="mu">' +
            esc(e.subject) +
            (e.due ? " · Due " + esc(e.due) : "") +
            "</span></div>" +
            t +
            "</div>" +
            (i
              ? i.marks || i.remark
                ? '<div class="t-qv" style="margin-top:8px"><b>Teacher feedback:</b> ' +
                  esc(i.marks || "") +
                  (i.remark ? " · " + esc(i.remark) : "") +
                  "</div>"
                : '<p class="mu" style="margin:8px 0 0">Submitted · waiting for teacher review.</p>'
              : '<div style="margin-top:8px"><input id="sub_f_' +
                e._id +
                '" type="file" accept=".pdf,image/*"><input id="sub_l_' +
                e._id +
                '" placeholder="Or paste Drive/photo link"><button style="width:100%" onclick="submitHw(\'' +
                e._id +
                "','" +
                e.cls +
                "')\">Submit homework</button></div>") +
            "</div>"
          );
        };
        if (isT) return e + t.map(n).join("");
        var i = t.filter(function (e) {
            return !S.submissions.some(function (t) {
              return t.hwid === e._id;
            });
          }),
          a = t.filter(function (e) {
            return S.submissions.some(function (t) {
              return t.hwid === e._id;
            });
          }),
          s =
            e +
            (i.length
              ? i.map(n).join("")
              : '<p class="mu" style="margin:8px 0">✅ No pending homework!</p>');
        return (
          a.length &&
            (s +=
              '<details class="c" style="margin-top:10px"><summary><b>✅ Submitted Homework (' +
              a.length +
              ')</b><span class="mu">Tap to view</span></summary><div>' +
              a.map(n).join("") +
              "</div></details>"),
          s
        );
      }
      function myDoubtsCount() {
        return S.doubts.filter(function (e) {
          return e.cls === me.cls;
        }).length;
      }
      async function askDoubt() {
        var e = $("db_top").value.trim(),
          t = $("db_q").value.trim();
        if (t)
          try {
            (await fs
              .collection("doubts")
              .doc("d" + Date.now())
              .set({
                sid: me._id,
                name: String(me.name || "").split(/\s+/)[0],
                cls: me.cls,
                topic: e || "General",
                q: t,
                ts: Date.now(),
              }),
              ($("db_q").value = ""),
              alert("Doubt posted!"));
          } catch (e) {
            alert("Could not post");
          }
        else alert("Write your doubt first");
      }
      async function replyDoubt(e) {
        var t = $("dbr_" + e).value.trim();
        if (t)
          try {
            (await fs
              .collection("doubts")
              .doc(e)
              .update({ reply: t, repliedAt: Date.now() }),
              alert("Reply saved"));
          } catch (e) {
            alert("Could not save");
          }
        else alert("Write a reply");
      }
      function doubtsView() {
        var e = '<button class="t-back" onclick="go(\'home\')">‹ Home</button>';
        return (
          isT ||
            (e +=
              '<div class="c"><b>Ask a Doubt</b><input id="db_top" placeholder="Topic / Lecture name (optional)"><input id="db_q" placeholder="Write your question here..."><button style="width:100%" onclick="askDoubt()">Post Doubt</button></div>'),
          (e +=
            '<div class="t-sech"><span>Doubts (' +
            sorted(mine(S.doubts), "ts", -1).length +
            ")</span></div>") +
            '<div class="t-sbox"><input type="search" placeholder="Search doubts by topic or question..." value="' +
            qa(dbtQ) +
            '" oninput="dbtQ=this.value;renderDbtList()"></div><div id="dbtlist">' +
            dbtRows() +
            "</div>"
        );
      }
      var dbtQ = "";
      function renderDbtList() {
        var e = $("dbtlist");
        e && (e.innerHTML = dbtRows());
      }
      function dbtRows() {
        var e = dbtQ.trim().toLowerCase(),
          t = sorted(mine(S.doubts), "ts", -1).filter(function (t) {
            return (
              !t.liveChat &&
              (!e ||
                String(t.topic || "")
                  .toLowerCase()
                  .indexOf(e) > -1 ||
                String(t.q || "")
                  .toLowerCase()
                  .indexOf(e) > -1)
            );
          });
        if (!t.length)
          return emptyBox(
            "💬",
            "No doubts found",
            e
              ? "Try another search word."
              : "Students can post topic-wise questions anytime.",
          );
        var n = function (e) {
          var t = e.reply
              ? '<div class="t-qv" style="margin-top:8px"><b>Teacher:</b> ' +
                esc(e.reply) +
                "</div>"
              : '<div class="mu" style="margin-top:6px">Waiting for teacher reply...</div>',
            n = isT
              ? '<div style="margin-top:8px"><input id="dbr_' +
                e._id +
                '" placeholder="Write reply..." value="' +
                qa(e.reply || "") +
                '"><div class="t-two"><button onclick="replyDoubt(\'' +
                e._id +
                "')\">Save reply</button><button class=\"s t-danger\" onclick=\"del('doubts','" +
                e._id +
                "')\">Delete</button></div></div>"
              : "";
          return (
            '<div class="c" style="margin-top:8px"><div class="row"><b>' +
            esc(e.topic || "General") +
            '</b><span class="mu">Class ' +
            esc(e.cls) +
            " · " +
            esc(e.name) +
            '</span></div><p style="margin:6px 0 0">' +
            esc(e.q) +
            "</p>" +
            t +
            n +
            "</div>"
          );
        };
        if (e) return t.map(n).join("");
        var i = t.filter(function (e) {
            return !e.reply;
          }),
          a = t.filter(function (e) {
            return !!e.reply;
          }),
          s = i.map(n).join("");
        return (
          a.length &&
            (s +=
              '<details class="c" style="margin-top:10px"><summary><b>✅ Answered Doubts (' +
              a.length +
              ')</b><span class="mu">Tap to view</span></summary><div>' +
              a.map(n).join("") +
              "</div></details>"),
          s
        );
      }
      function badgesCard() {
        if (isT || !me) return "";
        var e =
            S.usage.find(function (e) {
              return e._id === me._id + "_" + curM();
            }) || {},
          t = e.minutes || 0,
          n = e.opens || 0,
          i = S.progress.filter(function (e) {
            return "rec" === e.kind || "mat" === e.kind;
          }).length,
          a = S.attendance.filter(function (e) {
            return e.month === curM();
          }).length,
          s = S.submissions.length,
          o = S.results.filter(function (e) {
            return e.score / (e.total || 1) >= 0.8;
          }).length,
          r = [];
        return (
          a >= 3 && r.push("⚡ Regular (" + a + " classes)"),
          i >= 5 && r.push("🔥 Active Learner (" + i + " done)"),
          s >= 1 && r.push("📝 Homework Hero"),
          o >= 1 && r.push("🏆 Top Scorer"),
          '<div class="c" style="margin-top:10px"><div class="row"><b>⏱️ Your Study Activity</b><span class="mu">' +
            esc(mName(curM())) +
            '</span></div><div class="t-two" style="margin-top:8px"><div class="t-qv" style="margin:0"><span class="mu">Time studied</span><br><b style="font-size:1.15rem;color:var(--ac)">' +
            esc(fmtMin(t)) +
            '</b></div><div class="t-qv" style="margin:0"><span class="mu">App opened</span><br><b style="font-size:1.15rem;color:var(--ac)">' +
            n +
            ' times</b></div></div><div class="mu" style="margin-top:8px">' +
            i +
            " completed · " +
            a +
            " classes attended</div>" +
            (r.length
              ? '<div class="badges-row">' +
                r
                  .map(function (e) {
                    return '<span class="t-chip ok">' + esc(e) + "</span>";
                  })
                  .join("") +
                "</div>"
              : "") +
            "</div>"
        );
      }
      var fmSub = "";
      function setFmSub(e) {
        ((fmSub = e), render());
      }
      async function addFormula() {
        var e = $("fm_s").value.trim(),
          t = $("fm_t").value.trim(),
          n = $("fm_b").value.trim(),
          i = $("f_cls").value;
        if (e && t && n)
          try {
            var a = "f" + Date.now();
            if ("ALL" === i) {
              var s = fs.batch();
              (CLASSES.forEach(function (i) {
                s.set(
                  fs.collection("classes").doc(i).collection("formulas").doc(a),
                  { subject: e, title: t, body: n, cls: i, ts: Date.now() },
                );
              }),
                await s.commit());
            } else
              await fs
                .collection("classes")
                .doc(i)
                .collection("formulas")
                .doc(a)
                .set({ subject: e, title: t, body: n, cls: i, ts: Date.now() });
            (($("fm_t").value = ""),
              ($("fm_b").value = ""),
              alert("Formula card added"));
          } catch (e) {
            alert("Could not save");
          }
        else alert("Fill subject, title and formula/points");
      }
      function formulaView() {
        var e = '<button class="t-back" onclick="go(\'home\')">‹ Home</button>';
        isT &&
          (e +=
            '<details class="c"><summary><b>＋ Add Formula / Revision Card</b></summary><input id="fm_s" placeholder="Subject (e.g. Maths, Physics)"><input id="fm_t" placeholder="Topic / Title"><textarea id="fm_b" rows="4" placeholder="Write key formulas or short revision points..."></textarea>' +
            clsSel(!0) +
            '<button style="width:100%" onclick="addFormula()">Add Card</button></details>');
        var t = sorted(mine(S.formulas), "ts", -1),
          n = [];
        (t.forEach(function (e) {
          var t = e.subject || "General";
          n.indexOf(t) < 0 && n.push(t);
        }),
          n.sort(),
          (e +=
            '<div class="t-sech"><span>Formula &amp; Revision Cards (' +
            t.length +
            ")</span></div>"),
          n.length > 1 &&
            (e +=
              '<div class="t-chips">' +
              [""]
                .concat(n)
                .map(function (e) {
                  return (
                    '<button type="button" class="' +
                    (fmSub === e ? "on" : "") +
                    '" data-sub="' +
                    qa(e) +
                    '" onclick="setFmSub(this.dataset.sub)">' +
                    (e ? esc(e) : "All") +
                    "</button>"
                  );
                })
                .join("") +
              "</div>"));
        var i = t.filter(function (e) {
          return !fmSub || (e.subject || "General") === fmSub;
        });
        return (
          e +
          (i.length
            ? i
                .map(function (e) {
                  return (
                    '<div class="c fcard" style="margin-top:8px"><div class="row"><div><b>' +
                    esc(e.title) +
                    '</b><br><span class="mu">' +
                    esc(e.subject || "General") +
                    " · Class " +
                    esc(e.cls) +
                    "</span></div>" +
                    delBtn("formulas", e) +
                    "</div><pre>" +
                    esc(e.body) +
                    "</pre></div>"
                  );
                })
                .join("")
            : emptyBox(
                "📐",
                "No formula cards yet",
                isT
                  ? "Tap Add Formula Card above to create quick revision notes."
                  : "Revision cards will appear here.",
              ))
        );
      }
      function applyTheme(e) {
        var t = document.documentElement;
        "light" === e || "dark" === e
          ? t.setAttribute("data-theme", e)
          : t.removeAttribute("data-theme");
        var n = $("themebtn");
        (n &&
          (n.textContent = "dark" === e ? "☀️" : "light" === e ? "🌙" : "🌓"),
          document
            .querySelectorAll("meta[name=theme-color]")
            .forEach(function (t) {
              t.content =
                "dark" === e
                  ? "#14171f"
                  : "light" === e
                    ? "#f7f3ea"
                    : t.media && t.media.indexOf("dark") > -1
                      ? "#15110c"
                      : "#fbf5e8";
            }));
      }
      function toggleTheme() {
        var e = document.documentElement.getAttribute("data-theme"),
          t =
            window.matchMedia &&
            window.matchMedia("(prefers-color-scheme: dark)").matches,
          n = e ? ("dark" === e ? "light" : "dark") : t ? "light" : "dark";
        try {
          localStorage.setItem("ss_theme", n);
        } catch (e) {}
        applyTheme(n);
      }
      !(function () {
        try {
          var e = localStorage.getItem("ss_theme");
          e && applyTheme(e);
        } catch (e) {}
      })();
      var BN = {
          Home: "হোম",
          Live: "লাইভ",
          Recorded: "রেকর্ড",
          Material: "নোটস",
          Tests: "পরীক্ষা",
          Fees: "ফি",
          Students: "ছাত্র",
          Status: "রিপোর্ট",
          "Live classes": "লাইভ ক্লাস",
          "Live Classes": "লাইভ ক্লাস",
          Recordings: "রেকর্ডিং",
          "Study material": "স্টাডি ম্যাটেরিয়াল",
          "Study Material": "স্টাডি ম্যাটেরিয়াল",
          "Your ID Card": "তোমার আইডি কার্ড",
          Homework: "হোমওয়ার্ক",
          Doubts: "ডাউট / প্রশ্ন",
          Notices: "নোটিশ",
          Formulas: "ফর্মুলা কার্ড",
          "Special Section": "স্পেশাল সেকশন",
          "Sign Up": "সাইন আপ",
          "Remind all": "সবাইকে রিমাইন্ড",
          Report: "রিপোর্ট",
          Logout: "লগআউট",
          Login: "লগইন",
          "Total due": "মোট বকেয়া",
          "Next class": "পরবর্তী ক্লাস",
          Explore: "অপশনসমূহ",
          Manage: "ম্যানেজ",
          "Welcome back": "স্বাগতম",
          "Sign in to continue learning.": "পড়াশোনা শুরু করতে লগইন করো।",
          "Good morning": "শুভ সকাল",
          "Good afternoon": "শুভ দুপুর",
          "Good evening": "শুভ সন্ধ্যা",
          "Teacher Panel": "টিচার প্যানেল",
          Teacher: "শিক্ষক",
          Student: "ছাত্র",
          "Change password": "পাসওয়ার্ড পরিবর্তন",
          "Save new password": "নতুন পাসওয়ার্ড সেভ করো",
          "All clear": "সব ক্লিয়ার",
          Clear: "ক্লিয়ার",
          "Tap to pay": "পে করতে ট্যাপ করো",
          "Nothing scheduled": "কোনো ক্লাস নেই",
          "Check back soon": "শীঘ্রই আপডেট হবে",
          "Check back soon!": "শীঘ্রই আপডেট হবে!",
          Pending: "বকেয়া",
          Collected: "আদায়",
          "Collected this month": "এই মাসে আদায়",
          Active: "সক্রিয়",
          Idle: "নিষ্ক্রিয়",
          Installed: "ইনস্টল",
          "Total time": "মোট সময়",
          "Pay now": "এখনই পে করো",
          "Open Fees": "ফি পেজ খোলো",
          "Receipts and payment history are in the Fees tab.":
            "রসিদ ও পেমেন্টের হিসাব ফি ট্যাবে পাবে।",
          "Pay with UPI": "UPI দিয়ে পে করো",
          "Any UPI app": "যেকোনো UPI অ্যাপ",
          "Add Student": "ছাত্র যোগ করো",
          "Pick from phone contacts": "ফোন কন্টাক্ট থেকে নাও",
          Add: "যোগ করো",
          "Schedule Live Class": "লাইভ ক্লাস শিডিউল করো",
          "Add Recording": "রেকর্ডিং যোগ করো",
          "Add Material": "নোটস / পিডিএফ যোগ করো",
          "Handwritten notes": "হাতের লেখা নোটস",
          "Typed notes": "টাইপ করা নোটস",
          "Question papers & tests": "প্রশ্নপত্র ও টেস্ট",
          All: "সব",
          Free: "ফ্রি",
          Premium: "প্রিমিয়াম",
          "★ Saved": "★ সেভ করা",
          Watch: "দেখো",
          Open: "খোলো",
          Join: "জয়েন করো",
          "Make Free": "ফ্রি করো",
          "Make Premium": "প্রিমিয়াম করো",
          "Clear all dues to unlock": "আনলক করতে সব বকেয়া মেটাও",
          "Your progress": "তোমার অগ্রগতি",
          "Study Progress & Badges": "পড়াশোনার অগ্রগতি ও ব্যাজ",
          "Attend classes, submit homework & score 80%+ to unlock badges!":
            "ক্লাস করো, হোমওয়ার্ক জমা দাও ও ৮০%+ নম্বর পেয়ে ব্যাজ জেতো!",
          "Your Performance": "তোমার পারফরম্যান্স",
          "No tests yet": "এখনো কোনো পরীক্ষা নেই",
          "Your teacher will add mock tests and quizzes here.":
            "তোমার শিক্ষক এখানে মক টেস্ট ও কুইজ যোগ করবেন।",
          "Start test": "পরীক্ষা শুরু করো",
          "Resume test": "পরীক্ষা চালিয়ে যাও",
          "Review answers": "উত্তর দেখো",
          "Submit test": "পরীক্ষা জমা দাও",
          "This test is closed.": "এই পরীক্ষাটি বন্ধ আছে।",
          "Submitted. Checking your score...": "জমা হয়েছে। নম্বর দেখা হচ্ছে...",
          "🏆 Class Top 3": "🏆 ক্লাসের সেরা ৩",
          "＋ Create a test": "＋ নতুন পরীক্ষা বানাও",
          "Publish test": "পরীক্ষা পাবলিশ করো",
          "Add this question": "প্রশ্ন যোগ করো",
          "Close test": "পরীক্ষা বন্ধ করো",
          "Reopen test": "পরীক্ষা আবার খোলো",
          Delete: "মুছে ফেলো",
          Results: "ফলাফল",
          Retake: "আবার দাও",
          "Who owes": "কার কত বাকি",
          "Tap a student": "ছাত্রের নামের উপর ট্যাপ করো",
          "Payment settings": "পেমেন্ট সেটিংস",
          Save: "সেভ করো",
          "2% App Discount": "২% অ্যাপ ডিসকাউন্ট",
          "ON · App payers get 2% off": "চালু · অ্যাপ থেকে পে করলে ২% ছাড়",
          "OFF · Everyone pays full amount": "বন্ধ · সবাইকে পুরো টাকা দিতে হবে",
          "Turn OFF": "বন্ধ করো",
          "Turn ON": "চালু করো",
          "Monthly reminders": "মাসিক রিমাইন্ডার",
          "Send to next student on WhatsApp": "হোয়াটসঅ্যাপে পরের ছাত্রকে পাঠাও",
          "Download PDF": "পিডিএফ ডাউনলোড",
          "Export CSV (Excel)": "CSV (এক্সেল) ডাউনলোড",
          "Export Fee Report (CSV / Excel)":
            "ফি রিপোর্ট ডাউনলোড (CSV / এক্সেল)",
          "Most active first": "সবচেয়ে সক্রিয় আগে",
          Profile: "প্রোফাইল",
          "Payment status": "পেমেন্ট স্ট্যাটাস",
          "Send login details": "লগইন ডিটেইলস পাঠাও",
          "App activity": "অ্যাপ অ্যাক্টিভিটি",
          "Edit profile": "প্রোফাইল এডিট করো",
          "Save changes": "পরিবর্তন সেভ করো",
          "Delete this student": "এই ছাত্রকে মুছে ফেলো",
          Dues: "বকেয়া তালিকা",
          "Nothing is due.": "কোনো বকেয়া নেই।",
          "＋ Add due": "＋ বকেয়া যোগ করো",
          "Add due": "বকেয়া যোগ করো",
          "Change monthly fee": "মাসিক ফি পরিবর্তন করো",
          "Save fee": "ফি সেভ করো",
          "Send reminder": "রিমাইন্ডার পাঠাও",
          Confirm: "কনফার্ম",
          Reject: "বাতিল",
          Partial: "আংশিক",
          "View SS": "স্ক্রিনশট দেখো",
          Receipt: "রসিদ",
          Undo: "আগের অবস্থায় ফেরত",
          "Post Notice": "নোটিশ পোস্ট করো",
          Post: "পোস্ট করো",
          "＋ Assign Homework": "＋ হোমওয়ার্ক দাও",
          Assign: "দাও",
          "Submit homework": "হোমওয়ার্ক জমা দাও",
          "View sheet": "শিট দেখো",
          "Open work": "কাজ দেখো",
          "Save feedback": "মন্তব্য সেভ করো",
          Submitted: "জমা হয়েছে",
          "Ask a Doubt": "ডাউট / প্রশ্ন করো",
          "Post Doubt": "প্রশ্ন পোস্ট করো",
          "Save reply": "উত্তর সেভ করো",
          "Waiting for teacher reply...": "শিক্ষকের উত্তরের অপেক্ষায়...",
          "Add Profile Photo": "প্রোফাইল ফটো যোগ করো",
          "Change Photo": "ফটো পরিবর্তন করো",
          "Remove Photo": "ফটো সরাও",
          "Download ID Card (PNG)": "আইডি কার্ড ডাউনলোড (PNG)",
          "Download PNG": "PNG ডাউনলোড",
          "＋ Add Formula / Revision Card": "＋ ফর্মুলা / রিভিশন কার্ড যোগ করো",
          "Add Card": "কার্ড যোগ করো",
          "No live classes scheduled": "কোনো লাইভ ক্লাস নেই",
          "No recordings found": "কোনো রেকর্ডিং পাওয়া যায়নি",
          "Nothing here yet": "এখানে এখনো কিছু নেই",
          "No notices yet": "কোনো নোটিশ নেই",
          "No homework yet": "কোনো হোমওয়ার্ক নেই",
          "No doubts found": "কোনো ডাউট পাওয়া যায়নি",
          "No formula cards yet": "কোনো ফর্মুলা কার্ড নেই",
          "No pending payment claims": "কোনো পেন্ডিং পেমেন্ট নেই",
          'When a student taps "I have paid", it will appear here.':
            'কোনো ছাত্র "I have paid" চাপলে এখানে দেখাবে।',
          "All Classes": "সব ক্লাস",
          "Install app": "অ্যাপ ইনস্টল করো",
          Close: "বন্ধ করো",
          Cancel: "বাতিল",
          OK: "ঠিক আছে",
          "Protected Content": "সুরক্ষিত কন্টেন্ট",
          "Resume viewing": "আবার দেখো",
          "View & download": "দেখো ও ডাউনলোড করো",
          "Nobody owes": "কারো বাকি নেই",
          "All done": "সব শেষ",
          Yes: "হ্যাঁ",
          No: "না",
          Never: "কখনো না",
          "Just now": "এইমাত্র",
          Ended: "শেষ",
        },
        BN_PH = {
          "Student ID": "স্টুডেন্ট আইডি",
          Password: "পাসওয়ার্ড",
          "Teacher email": "টিচার ইমেইল",
          "Search by name or ID": "নাম বা আইডি দিয়ে খুঁজুন",
          "Search recordings...": "রেকর্ডিং খুঁজুন...",
          "Search doubts by topic or question...":
            "টপিক বা প্রশ্ন দিয়ে খুঁজুন...",
          "Notice title": "নোটিশের শিরোনাম",
          "Message / details": "বিস্তারিত বার্তা",
          Subject: "বিষয়",
          Title: "শিরোনাম",
          "Topic / Lecture name (optional)": "টপিক / লেকচারের নাম (ঐচ্ছিক)",
          "Write your question here...": "তোমার প্রশ্ন এখানে লেখো...",
          "Write reply...": "উত্তর লেখো...",
          "Marks (e.g. 9/10)": "নম্বর (যেমন 9/10)",
          Remark: "মন্তব্য",
          "New password (at least 6 characters)":
            "নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)",
          "Type it again": "আবার লেখো",
        },
        BN_RX = [
          [/^(\d+) enrolled$/, "$1 জন ভর্তি"],
          [/^(₹[\d,]+) pending$/, "$1 বাকি"],
          [/^(\d+) installed the app$/, "$1 জন ইনস্টল করেছে"],
          [/^(\d+) created$/, "$1 টি তৈরি"],
          [/^(\d+) upcoming$/, "$1 টি আসন্ন"],
          [/^(\d+) videos$/, "$1 টি ভিডিও"],
          [/^(\d+) files?$/, "$1 টি ফাইল"],
          [/^(\d+) assigned$/, "$1 টি দেওয়া হয়েছে"],
          [/^(\d+) unanswered$/, "$1 টি উত্তর বাকি"],
          [/^(\d+) posted$/, "$1 টি পোস্ট"],
          [/^(\d+) cards$/, "$1 টি কার্ড"],
          [/^(\d+) to take$/, "$1 টি বাকি"],
          [/^(\d+) to remind$/, "$1 জনকে রিমাইন্ড"],
          [/^(\d+) in class$/, "ক্লাসে $1 টি"],
          [/^(\d+) pending$/, "$1 টি বাকি"],
          [/^(\d+) classes attended$/, "$1 টি ক্লাস উপস্থিত"],
          [
            /^(\d+) completed · (\d+) attended$/,
            "$1 টি সম্পূর্ণ · $2 টি ক্লাস উপস্থিত",
          ],
          [
            /^(\d+) of (\d+) (watched|completed)$/,
            "$2 টির মধ্যে $1 টি সম্পূর্ণ",
          ],
          [/^All students \((\d+)\)$/, "সকল ছাত্র ($1)"],
          [/^Your tests \((\d+)\)$/, "তোমার পরীক্ষা ($1)"],
          [/^Homework \((\d+)\)$/, "হোমওয়ার্ক ($1)"],
          [/^Doubts \((\d+)\)$/, "ডাউট / প্রশ্ন ($1)"],
          [/^Notices \((\d+)\)$/, "নোটিশ ($1)"],
          [/^Notifications · (.+) \((\d+)\)$/, "নোটিফিকেশন · $1 ($2)"],
          [
            /^Formula & Revision Cards \((\d+)\)$/,
            "ফর্মুলা ও রিভিশন কার্ড ($1)",
          ],
          [/^Submissions \((\d+)\)$/, "জমা দিয়েছে ($1)"],
          [/^Attended \((\d+)\)$/, "উপস্থিত ($1)"],
          [/^Paid history \((\d+)\)$/, "পরিশোধিত ($1)"],
          [/^Questions \((\d+)\)$/, "প্রশ্ন ($1)"],
          [/^Question (\d+) of (\d+)$/, "প্রশ্ন $1 / $2"],
          [/^(\d+)\/(\d+) answered$/, "$1/$2 উত্তর দেওয়া হয়েছে"],
          [/^Class ([A-Z0-9]+)$/, "ক্লাস $1"],
          [/^(₹[\d,]+) due$/, "$1 বাকি"],
          [/^Hi, (.+) \(Class (.+)\)$/, "হ্যালো, $1 (ক্লাস $2)"],
          [/^(\d+) pending item\(s\)$/, "$1 টি বকেয়া আছে"],
          [/^I have paid (₹[\d,]+)$/, "আমি $1 দিয়েছি"],
          [/^Confirm (₹[\d,]+)$/, "কনফার্ম $1"],
          [/^Receive (₹[\d,]+)$/, "জমা নিন $1"],
          [/^Clear (₹[\d,]+) due$/, "$1 বাকি মেটাও"],
        ];
      function trBn(e) {
        if (BN[e]) return BN[e];
        for (var t = 0; t < BN_RX.length; t++)
          if (BN_RX[t][0].test(e)) return e.replace(BN_RX[t][0], BN_RX[t][1]);
        return e;
      }
      var _enTxt = new WeakMap(),
        _enPh = new WeakMap(),
        _hasBn = !1,
        _lang = (function () {
          try {
            return localStorage.getItem("ss_lang") || "en";
          } catch (e) {
            return "en";
          }
        })();
      function toggleLang() {
        _lang = "bn" === _lang ? "en" : "bn";
        try {
          localStorage.setItem("ss_lang", _lang);
        } catch (e) {}
        var e = $("langbtn");
        (e && (e.textContent = "bn" === _lang ? "EN" : "বাং"),
          me ? start() : applyLang());
      }
      function applyLang() {
        var e = $("langbtn");
        (e && (e.textContent = "bn" === _lang ? "EN" : "বাং"),
          ("bn" === _lang || _hasBn) &&
            ("bn" === _lang && (_hasBn = !0),
            [$("app"), $("home"), $("viewer"), $("modal"), $("dlg")]
              .filter(Boolean)
              .forEach(function (e) {
                for (
                  var t,
                    n = document.createTreeWalker(
                      e,
                      NodeFilter.SHOW_TEXT,
                      null,
                      !1,
                    );
                  (t = n.nextNode());
                ) {
                  var i = t.parentElement;
                  if (i) {
                    var a = i.tagName;
                    if (
                      "SCRIPT" !== a &&
                      "STYLE" !== a &&
                      "langbtn" !== i.id &&
                      "themebtn" !== i.id &&
                      "fsbtn" !== i.id &&
                      "notifbtn" !== i.id &&
                      "nbadge" !== i.id
                    ) {
                      var s = t.nodeValue;
                      if (s && s.trim()) {
                        _enTxt.has(t) || _enTxt.set(t, s);
                        var o = _enTxt.get(t);
                        if ("bn" === _lang) {
                          var r = o.match(/^\s*/)[0],
                            l = o.match(/\s*$/)[0],
                            c = o.trim(),
                            d = trBn(c);
                          d !== c && (t.nodeValue = r + d + l);
                        } else t.nodeValue !== o && (t.nodeValue = o);
                      }
                    }
                  }
                }
                e.querySelectorAll(
                  "input[placeholder],textarea[placeholder]",
                ).forEach(function (e) {
                  _enPh.has(e) ||
                    _enPh.set(e, e.getAttribute("placeholder") || "");
                  var t = _enPh.get(e);
                  e.setAttribute(
                    "placeholder",
                    ("bn" === _lang && BN_PH[t]) || t,
                  );
                });
              })));
      }
      var BN_REV = {};
      async function commitDeletes(e) {
        for (var t = 0; t < e.length; t += 450) {
          var n = fs.batch();
          (e.slice(t, t + 450).forEach(function (e) {
            n.delete(e);
          }),
            await n.commit());
        }
      }
      async function dlCsv(e, t) {
        var n =
            "\ufeff" +
            t
              .map(function (e) {
                return e
                  .map(function (e) {
                    return (
                      '"' + String(null == e ? "" : e).replace(/"/g, '""') + '"'
                    );
                  })
                  .join(",");
              })
              .join("\r\n"),
          i = new Blob([n], { type: "text/csv;charset=utf-8" });
        try {
          var a = new File([i], e, { type: "text/csv" });
          if (navigator.canShare && navigator.canShare({ files: [a] }))
            return void (await navigator.share({ files: [a], title: e }));
        } catch (e) {}
        try {
          var s = document.createElement("a");
          ((s.href = URL.createObjectURL(i)), (s.download = e), s.click());
        } catch (e) {}
        ((window._lastCsv = n),
          openViewerShell(e),
          ($("vstage").innerHTML =
            '<div style="width:100%;max-width:640px;background:var(--surface);padding:14px;border-radius:14px;border:1px solid var(--line)"><div class="row" style="margin-bottom:10px"><b>📊 ' +
            esc(e) +
            '</b><button onclick="copyLastCsv()">📋 Copy All</button></div><div style="overflow:auto;max-height:60vh;font-size:.82rem"><table style="width:100%;border-collapse:collapse">' +
            t
              .map(function (e, t) {
                return (
                  '<tr style="border-bottom:1px solid var(--line);' +
                  (0 === t ? "font-weight:700;background:var(--bg2)" : "") +
                  '">' +
                  e
                    .map(function (e) {
                      return (
                        '<td style="padding:6px 8px;white-space:nowrap">' +
                        esc(e) +
                        "</td>"
                      );
                    })
                    .join("") +
                  "</tr>"
                );
              })
              .join("") +
            '</table></div><p class="mu" style="margin:10px 0 0;font-size:.8rem">Tip: Tap Copy All and paste into Excel/Google Sheets, or open app in Chrome to download .csv directly.</p></div>'));
      }
      function copyLastCsv() {
        window._lastCsv &&
          navigator.clipboard &&
          navigator.clipboard
            .writeText(window._lastCsv)
            .then(function () {
              toast("Copied! Paste in Excel / Sheets ✓");
            })
            .catch(function () {});
      }
      function exportStatusCsv() {
        var e = statusRows(rptM);
        if (e.length) {
          var t = [
            [
              "#",
              "Student",
              "ID",
              "Class",
              "App Installed",
              "Last Seen",
              "Time Used (min)",
              "Opens",
              "Fee Due (Rs)",
            ],
          ];
          (e.forEach(function (e, n) {
            t.push([
              n + 1,
              e.s.name,
              e.s._id,
              e.s.cls,
              e.inst ? "Yes" : "No",
              fdate(e.last),
              e.min,
              e.opens,
              e.due,
            ]);
          }),
            dlCsv("SS-Class-activity-" + rptM + ".csv", t));
        } else alert("No students yet");
      }
      function exportFeesCsv() {
        if (S.students.length) {
          var e = [
            [
              "Student",
              "ID",
              "Class",
              "Phone",
              "Monthly Fee (Rs)",
              "Discount (Rs)",
              "Total Due (Rs)",
            ],
          ];
          (S.students
            .slice()
            .sort(function (e, t) {
              return dueOf(t) - dueOf(e);
            })
            .forEach(function (t) {
              e.push([
                t.name,
                t._id,
                t.cls,
                t.ph || "",
                t.fee || 0,
                t.discount || 0,
                dueOf(t),
              ]);
            }),
            dlCsv("SS-Class-fees-" + curM() + ".csv", e));
        } else alert("No students yet");
      }
      function emptyBox(e, t, n) {
        return (
          '<div class="empty"><span class="ei">' +
          e +
          "</span><b>" +
          esc(t) +
          "</b>" +
          (n ? '<span class="mu">' + esc(n) + "</span>" : "") +
          "</div>"
        );
      }
      Object.keys(BN).forEach(function (e) {
        BN_REV[BN[e]] = e;
      });
      var _wasOff = !1 === navigator.onLine;
      function offlineBanner() {
        return !1 !== navigator.onLine
          ? ""
          : '<div class="c" style="margin-bottom:10px;border-left:4px solid var(--warn,#f59e0b);display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px"><div style="font-size:.86rem"><b>📶 Offline Mode</b><br><span class="mu">Read saved files, formulas &amp; cached notes without internet.</span></div><button class="s" style="white-space:nowrap;flex-shrink:0" onclick="go(\'offline\')">📥 Saved (' +
              Object.keys(offMap || {}).length +
              ")</button></div>";
      }
      function updateNet() {
        var e = $("netdot"),
          t = !1 !== navigator.onLine;
        (e &&
          (e.classList.toggle("off", !t),
          (e.title = t ? "Online" : "Offline (cached mode)")),
          _wasOff && t
            ? ((_wasOff = !1),
              me &&
                (toast("🟢 Back Online — Syncing latest updates"),
                softRender()))
            : t || ((_wasOff = !0), me && softRender()));
      }
      function uiDialog(e, t, n) {
        return new Promise(function (i) {
          var a = $("dlg"),
            s = $("dlg-msg"),
            o = $("dlg-inp"),
            r = $("dlg-yes"),
            l = $("dlg-no");
          function c(e) {
            ((a.style.display = "none"),
              (r.onclick = null),
              (l.onclick = null),
              (a.onclick = null),
              i(e));
          }
          ((s.textContent = e),
            t
              ? (o.classList.remove("hide"),
                (o.value = n || ""),
                setTimeout(function () {
                  o.focus();
                }, 50))
              : (o.classList.add("hide"), (o.value = "")),
            (a.style.display = "flex"),
            (r.onclick = function () {
              c(!t || o.value);
            }),
            (l.onclick = function () {
              c(!!t && null);
            }),
            (a.onclick = function (e) {
              e.target === a && c(!!t && null);
            }));
        });
      }
      function uiConfirm(e) {
        return uiDialog(e, !1);
      }
      function uiPrompt(e, t) {
        return uiDialog(e, !0, t);
      }
      (window.addEventListener("online", updateNet),
        window.addEventListener("offline", updateNet),
        window.addEventListener(
          "scroll",
          function () {
            var e = $("topbtn");
            e && e.classList.toggle("on", window.scrollY > 360);
          },
          { passive: !0 },
        ));
      var FS_LVLS = [
          ["xs", "XS"],
          ["s", "S"],
          ["m", "M"],
          ["l", "L"],
          ["xl", "XL"],
        ],
        FF_STYLES = [
          ["", "Classic"],
          ["modern", "Modern"],
          ["rounded", "Rounded"],
          ["serif", "Editorial"],
        ];
      function applySize(e) {
        var t = document.documentElement;
        ("compact" === e && (e = "s"),
          "large" === e && (e = "l"),
          e && ["xs", "s", "m", "l", "xl"].indexOf(e) > -1
            ? t.setAttribute("data-fs", e)
            : ((e = "m"), t.removeAttribute("data-fs")));
        var n = $("fsbtn");
        (n && (n.textContent = "m" === e ? "Aa" : e.toUpperCase()),
          renderFontOpts());
      }
      function applyFont(e) {
        var t = document.documentElement;
        (e && ["modern", "rounded", "serif"].indexOf(e) > -1
          ? t.setAttribute("data-ff", e)
          : ((e = ""), t.removeAttribute("data-ff")),
          renderFontOpts());
      }
      function setFontSizeLvl(e) {
        try {
          localStorage.setItem("ss_fs", e);
        } catch (e) {}
        applySize(e);
      }
      function setFontStyle(e) {
        try {
          localStorage.setItem("ss_ff", e);
        } catch (e) {}
        applyFont(e);
      }
      function renderFontOpts() {
        var e = document.documentElement.getAttribute("data-fs") || "m",
          t = document.documentElement.getAttribute("data-ff") || "",
          n = $("fs_opts"),
          i = $("ff_opts");
        (n &&
          (n.innerHTML = FS_LVLS.map(function (t) {
            return (
              '<button class="' +
              (e === t[0] ? "" : "s") +
              '" style="min-height:40px;padding:6px 4px" onclick="setFontSizeLvl(\'' +
              t[0] +
              "')\">" +
              t[1] +
              "</button>"
            );
          }).join("")),
          i &&
            (i.innerHTML = FF_STYLES.map(function (e) {
              return (
                '<button class="' +
                (t === e[0] ? "" : "s") +
                '" style="min-height:42px;padding:6px 10px" onclick="setFontStyle(\'' +
                e[0] +
                "')\">" +
                e[1] +
                "</button>"
              );
            }).join("")));
      }
      function renderDrawer() {
        var e = $("drw_nav"),
          t = $("drw_logo"),
          n = $("drw_name"),
          i = $("drw_sub");
        if (
          (t &&
            (t.src =
              !isT && me && me.photo
                ? safe(me.photo)
                : $("barlogo")
                  ? $("barlogo").src
                  : ""),
          t &&
            (t.style.borderRadius = !isT && me && me.photo ? "99px" : "10px"),
          t && (t.style.objectFit = "cover"),
          n &&
            (n.textContent = isT
              ? "Teacher Panel"
              : me
                ? me.name
                : "SS Class 2.0"),
          i &&
            (i.textContent = isT
              ? "17sangiri@gmail.com"
              : me
                ? "Class " +
                  me.cls +
                  " · " +
                  tierBadge(tierOfStu(me)) +
                  " " +
                  tierName(tierOfStu(me))
                : ""),
          e)
        ) {
          var a = isT
            ? [
                ["home", "Home", "🏠"],
                ["live", "Live Class", "🔴"],
                ["rec", "Recorded", "🎬"],
                ["mat", "Study Material", "📚"],
                ["tests", "Tests", "📝"],
                ["fee", "Fees & Controls", "💰"],
                ["stu", "Students", "👥"],
                ["status", "Report", "📊"],
                ["hw", "Homework", "📓"],
                ["doubts", "Doubts", "💬"],
                ["notice", "Notices", "📢"],
                ["formula", "Formulas", "📐"],
                ["special", "Special Section", "🎖️"],
              ]
            : [
                ["home", "Home", "🏠"],
                ["live", "Live Class", "🔴"],
                ["rec", "Recorded", "🎬"],
                ["mat", "Study Material", "📚"],
                ["tests", "Tests", "📝"],
                ["fee", "Fees", "💰"],
                ["hw", "Homework", "📓"],
                ["doubts", "Doubts", "💬"],
                ["formula", "Formulas", "📐"],
                ["offline", "Offline Saved", "📥"],
              ];
          (!isT && isEliteOn() && a.push(["special", "Special Section", "🎖️"]),
            (e.innerHTML =
              a
                .map(function (e) {
                  return (
                    '<button class="drw-item' +
                    (tab === e[0] ? " on" : "") +
                    '" onclick="closeDrawer();go(\'' +
                    e[0] +
                    "')\"><span>" +
                    e[2] +
                    "</span><span>" +
                    e[1] +
                    "</span></button>"
                  );
                })
                .join("") +
              (isT
                ? ""
                : '<button class="drw-item" onclick="openMyProfile()"><span>✏️</span><span>Edit Profile &amp; Photo</span></button>')));
        }
      }
      var PALS = [
        ["", "Royal Paper", "#15203b", "#e5c37a"],
        ["mint", "Emerald Mint", "#114232", "#4ade80"],
        ["indigo", "Ocean Indigo", "#1e2952", "#60a5fa"],
        ["rose", "Rosewood", "#5c192b", "#f48fb1"],
        ["violet", "Lavender", "#3b1d6a", "#c084fc"],
        ["mono", "Monochrome", "#111111", "#d4d4d4"],
      ];
      function applyPal(e) {
        var t = document.documentElement;
        e && ["mint", "indigo", "rose", "violet", "mono"].indexOf(e) > -1
          ? t.setAttribute("data-pal", e)
          : ((e = ""), t.removeAttribute("data-pal"));
        var n =
          PALS.find(function (t) {
            return t[0] === e;
          }) || PALS[0];
        ($("pal_lbl") && ($("pal_lbl").textContent = n[1].split(" ")[0]),
          renderPalOpts());
      }
      function setPal(e) {
        try {
          localStorage.setItem("ss_pal", e);
        } catch (e) {}
        applyPal(e);
      }
      function renderPalOpts() {
        var e = document.documentElement.getAttribute("data-pal") || "",
          t = $("pal_opts");
        t &&
          (t.innerHTML = PALS.map(function (t) {
            return (
              '<button class="' +
              (e === t[0] ? "" : "s") +
              '" style="display:flex;align-items:center;gap:8px;justify-content:flex-start;padding:10px 12px;min-height:46px" onclick="setPal(\'' +
              t[0] +
              '\')"><span class="pal-dot" style="background:linear-gradient(135deg,' +
              t[2] +
              " 50%," +
              t[3] +
              ' 50%)"></span><span style="font-size:.86rem">' +
              t[1] +
              "</span></button>"
            );
          }).join(""));
      }
      function openPalSheet() {
        (pushNav(), renderPalOpts());
        var e = $("pal_sheet");
        e && e.classList.add("on");
      }
      function closePalSheet() {
        var e = $("pal_sheet");
        e && e.classList.remove("on");
      }
      function openMyProfile() {
        (closeDrawer(),
          go("home"),
          setTimeout(function () {
            var e = $("acc_det");
            e &&
              ((e.open = !0),
              e.scrollIntoView({ behavior: "smooth", block: "center" }));
          }, 90));
      }
      function openDrawer() {
        (pushNav(), renderDrawer());
        var e = $("drawer");
        e && e.classList.add("on");
      }
      function closeDrawer() {
        var e = $("drawer");
        e && e.classList.remove("on");
      }
      function openFontSheet() {
        (pushNav(), renderFontOpts());
        var e = $("fs_sheet");
        e && e.classList.add("on");
      }
      function closeFontSheet() {
        var e = $("fs_sheet");
        e && e.classList.remove("on");
      }
      (!(function () {
        try {
          var e = localStorage.getItem("ss_pal");
          e && applyPal(e);
        } catch (e) {}
      })(),
        (function () {
          try {
            var e = localStorage.getItem("ss_fs");
            e && applySize(e);
            var t = localStorage.getItem("ss_ff");
            t && applyFont(t);
          } catch (e) {}
        })(),
        document.addEventListener("copy", function (e) {
          var t = e.target && e.target.tagName;
          "INPUT" !== t && "TEXTAREA" !== t && e.preventDefault();
        }),
        document.addEventListener("contextmenu", function (e) {
          var t = e.target && e.target.tagName;
          "INPUT" !== t && "TEXTAREA" !== t && e.preventDefault();
        }));
      var _seenPay = null;
      function payClaims() {
        if (!isT) return [];
        return S.pay
          .map(function (e) {
            var t = e.sid || sidOf(e._id),
              n = S.students.find(function (e) {
                return e._id === t;
              }),
              i = n
                ? items(n).find(function (t) {
                    return t.k === e._id;
                  })
                : null;
            if (!i && 0 === e._id.indexOf("elite_")) {
              var a = e._id.split("_")[2] || "";
              i = {
                k: e._id,
                t: mName(a) + " Elite Membership",
                a: eliteFeeAmt(),
              };
            }
            var s = i ? remOf(i) : 0;
            return i && hasOk(e._id, i.a)
              ? null
              : {
                  p: e,
                  s: n,
                  it: i,
                  amt: s,
                  title: i ? i.t : e._id,
                  name: n ? n.name : e.name || t,
                  cls: n ? n.cls : "-",
                };
          })
          .filter(Boolean)
          .sort(function (e, t) {
            return (t.p.ts || 0) - (e.p.ts || 0);
          });
      }
      function updateNotifBadge() {
        var e = $("nbadge");
        if (e && isT) {
          var t = payClaims().length;
          ((e.textContent = t > 99 ? "99+" : String(t)),
            e.classList.toggle("hide", 0 === t));
        }
      }
      function checkNewPay() {
        var e = S.pay.map(function (e) {
          return e._id;
        });
        if (null !== _seenPay) {
          var t = S.pay.filter(function (e) {
            return _seenPay.indexOf(e._id) < 0;
          });
          if (((_seenPay = e), t.length)) {
            var n = t[0],
              i = n.name || n.sid || "A student";
            if (
              (toast("🔔 " + i + ' tapped "I have paid"!'), navigator.vibrate)
            )
              try {
                navigator.vibrate([40, 40, 40]);
              } catch (e) {}
            if (
              "Notification" in window &&
              "granted" === Notification.permission
            )
              try {
                new Notification("SS Class 2.0 · Payment Claim", {
                  body:
                    i + ' tapped "I have paid". Open Notifications to confirm.',
                });
              } catch (e) {}
          }
        } else _seenPay = e;
      }
      function notifView() {
        var e = '<button class="t-back" onclick="go(\'home\')">‹ Home</button>',
          t = payClaims();
        return (
          (e +=
            '<div class="t-sech"><span>Notifications · ' +
            esc(mName(curM())) +
            " (" +
            t.length +
            ')</span><span class="mu">Resets monthly</span></div>'),
          "Notification" in window &&
            "default" === Notification.permission &&
            (e +=
              '<div class="c row" style="margin-bottom:8px"><span class="mu">Get browser alerts when a student pays</span><button class="s" onclick="Notification.requestPermission().then(function(){render()})">Enable</button></div>'),
          t.length
            ? e +
              t
                .map(function (e) {
                  return (
                    '<div class="c" style="margin-top:8px"><div class="row"><div><b>' +
                    esc(e.name) +
                    '</b> <span class="mu">· Class ' +
                    esc(e.cls) +
                    '</span><br><span class="mu">' +
                    esc(e.title) +
                    " · " +
                    esc(ago(e.p.ts)) +
                    '</span></div><div style="text-align:right"><b style="color:var(--ac);font-size:1.1rem">₹' +
                    inr(e.p.appDiscount ? appAmt(e.amt) : e.amt) +
                    "</b>" +
                    (e.p.appDiscount
                      ? '<br><span class="mu">2% app off</span>'
                      : "") +
                    '</div></div><div class="card-acts">' +
                    (e.p.ss
                      ? '<button class="s" onclick="openSs(\'' +
                        qa(safe(e.p.ss)) +
                        "','" +
                        qa(e.name) +
                        "')\">View SS</button>"
                      : "") +
                    "<button onclick=\"okPay('" +
                    e.p._id +
                    "')\">Confirm ₹" +
                    inr(e.p.appDiscount ? appAmt(e.amt) : e.amt) +
                    '</button><button class="s" onclick="rejectPay(\'' +
                    e.p._id +
                    "')\">Reject</button>" +
                    (e.s
                      ? '<button class="s" onclick="openStu(\'' +
                        e.s._id +
                        "','pay')\">Profile</button>"
                      : "") +
                    "</div></div>"
                  );
                })
                .join("")
            : e +
              emptyBox(
                "🔔",
                "No pending payment claims",
                'When a student taps "I have paid", it will appear here.',
              )
        );
      }
      var _lbOpen = !1,
        _lbRecOnly = !1,
        _lbCls = "",
        _lbUnsub = null,
        _lbRtcUnsub = null,
        _lbChatUnsub = null,
        _lbStream = null,
        _lbPeers = {},
        _lbAnswering = {},
        _lbAudOn = !1,
        _lbMuted = !1,
        _lbRec = null,
        _lbRecChunks = [],
        _lbAc = null,
        _lbDest = null,
        _lbLastBlob = null,
        _lbPages = [{ bg: "blank", st: [] }],
        _lbRedo = [],
        _lbPg = 0,
        _lbTool = "pen",
        _lbCol = "#1f2430",
        _lbSz = 4,
        _lbDraw = !1,
        _lbCur = null,
        _lbFlushT = 0,
        _lbHand = !1,
        _lbChatOpen = !1,
        _lbStartTs = 0,
        _lbTimerId = 0,
        _lbLaser = null,
        _lbLaserT = 0,
        _lbPoll = null,
        _lbPollVotes = {},
        _lbMyVote = "",
        RTC_CFG = {
          iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun1.l.google.com:19302" },
          ],
        };
      function fmtDur(e) {
        e = Math.max(0, Math.floor(e));
        var t = Math.floor(e / 3600),
          n = Math.floor((e % 3600) / 60),
          i = e % 60;
        return (
          (t > 0 ? ("0" + t).slice(-2) + ":" : "") +
          ("0" + n).slice(-2) +
          ":" +
          ("0" + i).slice(-2)
        );
      }
      function lbTick() {
        var e = $("lb_timer");
        e &&
          _lbStartTs &&
          (e.textContent = fmtDur((Date.now() - _lbStartTs) / 1e3));
      }
      function lbRenderTools() {
        var e = $("lb_top_acts"),
          t = $("lb_tools");
        if (e && t) {
          var n = Object.keys(_lbPeers).length;
          isT
            ? ((e.innerHTML =
                '<span id="lb_rec_st" class="t-chip" style="background:rgba(220,38,38,.18);color:#fca5a5;border-color:rgba(220,38,38,.4)">' +
                (_lbRec && "recording" === _lbRec.state
                  ? "⏺ " + fmtBytes(_lbRecBytes)
                  : "⏸") +
                '</span><button class="' +
                (_lbAudOn ? "" : "s") +
                '" onclick="toggleLiveAudio()">' +
                (_lbAudOn ? (_lbRecOnly ? "🎙️ ON" : "🎙️ " + n) : "🎙️ Mic") +
                "</button>" +
                (_lbRecOnly
                  ? ""
                  : '<button class="s" onclick="lbLaunchPoll()">📊</button><button class="s" onclick="toggleLbChat()">💬</button>') +
                '<button style="background:#2f6b4f;color:#fff;border-color:#2f6b4f" onclick="endLiveClass()">' +
                (_lbRecOnly ? "✓ Save" : "✓ End &amp; Save") +
                '</button><button class="s" onclick="closeLiveBoard()">✕</button>'),
              (t.innerHTML =
                [
                  ["pen", "✏️"],
                  ["hi", "🖍️"],
                  ["er", "🧹"],
                  ["laser", "🔴"],
                ]
                  .map(function (e) {
                    return (
                      '<button class="' +
                      (_lbTool === e[0] ? "on" : "") +
                      '" onclick="lbSetTool(\'' +
                      e[0] +
                      "')\">" +
                      e[1] +
                      "</button>"
                    );
                  })
                  .join("") +
                [
                  "#1f2430",
                  "#2563eb",
                  "#dc2626",
                  "#16a34a",
                  "#d97706",
                  "#ffffff",
                ]
                  .map(function (e) {
                    return (
                      '<button class="lb-cbtn' +
                      (_lbCol === e && "er" !== _lbTool ? " on" : "") +
                      '" style="background:' +
                      e +
                      '" onclick="lbSetCol(\'' +
                      e +
                      "')\"></button>"
                    );
                  })
                  .join("") +
                [
                  [3, "S"],
                  [6, "M"],
                  [11, "L"],
                ]
                  .map(function (e) {
                    return (
                      '<button class="' +
                      (_lbSz === e[0] ? "on" : "") +
                      '" onclick="lbSetSz(' +
                      e[0] +
                      ')">' +
                      e[1] +
                      "</button>"
                    );
                  })
                  .join("") +
                '<button onclick="lbUndo()">↩</button><button onclick="lbClearPg()">🗑</button><button onclick="lbCycleBg()">🎨 ' +
                ((_lbPages[_lbPg] && _lbPages[_lbPg].bg) || "blank") +
                '</button><button onclick="lbPrevPg()">‹</button><span style="font-size:.8rem;color:#d8b872;font-weight:700;padding:0 3px">' +
                (_lbPg + 1) +
                "/" +
                _lbPages.length +
                '</span><button onclick="lbNextPg()">›</button><button onclick="lbAddPg()">+Pg</button><button onclick="lbSavePng()">💾</button><button onclick="lbShareYt()">📺</button>'))
            : ((e.innerHTML =
                '<button class="s" id="lb_mute_btn" onclick="toggleStuMute()">' +
                (_lbMuted ? "🔇 Unmute" : "🔊 Sound") +
                '</button><button class="' +
                (_lbHand ? "" : "s") +
                '" onclick="toggleStuHand()">' +
                (_lbHand ? "✋ Raised" : "✋ Hand") +
                '</button><button class="s" onclick="toggleLbChat()">💬 Chat</button><button class="s" onclick="closeLiveBoard()">Leave</button>'),
              (t.innerHTML =
                '<span style="font-size:.82rem;color:#e5e7eb">📺 Live Studio · Page ' +
                (_lbPg + 1) +
                " of " +
                _lbPages.length +
                "</span>" +
                (_lbPages.length > 1
                  ? '<button onclick="lbPrevPg()">‹ Prev</button><button onclick="lbNextPg()">Next ›</button>'
                  : "")));
        }
      }
      function lbSetTool(e) {
        ((_lbTool = e), lbRenderTools());
      }
      function lbSetCol(e) {
        (("er" !== _lbTool && "laser" !== _lbTool) || (_lbTool = "pen"),
          (_lbCol = e),
          lbRenderTools());
      }
      function lbSetSz(e) {
        ((_lbSz = e), lbRenderTools());
      }
      function lbUndo() {
        if (isT) {
          var e = _lbPages[_lbPg];
          e &&
            e.st.length &&
            (_lbRedo.push(e.st.pop()), lbPaint(), lbSyncNow());
        }
      }
      function lbRedoFn() {
        if (isT && _lbRedo.length) {
          var e = _lbPages[_lbPg];
          e && (e.st.push(_lbRedo.pop()), lbPaint(), lbSyncNow());
        }
      }
      function lbClearPg() {
        if (isT) {
          var e = _lbPages[_lbPg];
          e && ((_lbRedo = []), (e.st = []), lbPaint(), lbSyncNow());
        }
      }
      function lbCycleBg() {
        if (isT) {
          var e = ["blank", "ruled", "grid", "dark"],
            t = _lbPages[_lbPg];
          if (t) {
            var n = e[(e.indexOf(t.bg || "blank") + 1) % e.length];
            ((t.bg = n),
              "dark" === n && "#1f2430" === _lbCol
                ? (_lbCol = "#ffffff")
                : "dark" !== n && "#ffffff" === _lbCol && (_lbCol = "#1f2430"),
              lbPaint(),
              lbRenderTools(),
              lbSyncNow());
          }
        }
      }
      function lbPrevPg() {
        _lbPg > 0 && (_lbPg--, lbPaint(), lbRenderTools(), isT && lbSyncNow());
      }
      function lbNextPg() {
        _lbPg < _lbPages.length - 1 &&
          (_lbPg++, lbPaint(), lbRenderTools(), isT && lbSyncNow());
      }
      function lbAddPg() {
        isT &&
          (_lbPages.push({
            bg: (_lbPages[_lbPg] && _lbPages[_lbPg].bg) || "blank",
            st: [],
          }),
          (_lbPg = _lbPages.length - 1),
          (_lbRedo = []),
          lbPaint(),
          lbRenderTools(),
          lbSyncNow());
      }
      function lbSavePng() {
        var e = $("lb_cv");
        if (e) {
          var t = document.createElement("a");
          ((t.download = "SS-Class-" + _lbCls + "-Page" + (_lbPg + 1) + ".png"),
            (t.href = e.toDataURL("image/png")),
            t.click(),
            toast("Board page saved as PNG"));
        }
      }
      function lbPaint() {
        var e = $("lb_cv");
        if (e) {
          var t =
              e.getContext("2d", { desynchronized: !0 }) || e.getContext("2d"),
            n = e.width,
            i = e.height,
            a = _lbPages[_lbPg] || { bg: "blank", st: [] },
            s = a.bg || "blank";
          if (
            ((t.fillStyle = "dark" === s ? "#161b26" : "#ffffff"),
            t.fillRect(0, 0, n, i),
            "ruled" === s)
          ) {
            ((t.strokeStyle = "rgba(37,99,235,0.16)"), (t.lineWidth = 1.5));
            for (var o = 60; o < i; o += 44)
              (t.beginPath(), t.moveTo(0, o), t.lineTo(n, o), t.stroke());
          }
          if ("grid" === s) {
            ((t.strokeStyle = "rgba(31,42,68,0.10)"), (t.lineWidth = 1));
            for (var r = 40; r < n; r += 40)
              (t.beginPath(), t.moveTo(r, 0), t.lineTo(r, i), t.stroke());
            for (o = 40; o < i; o += 40)
              (t.beginPath(), t.moveTo(0, o), t.lineTo(n, o), t.stroke());
          }
          ((a.st || []).forEach(function (e) {
            if (
              (t.save(),
              (t.lineCap = "round"),
              (t.lineJoin = "round"),
              "text" === e.t)
            )
              return (
                (t.fillStyle = e.c || "#1f2430"),
                (t.font =
                  "600 " + (5 * (e.w || 4) + 12) + "px Manrope, sans-serif"),
                t.fillText(e.txt || "", e.x || 0, e.y || 0),
                void t.restore()
              );
            if ("rect" === e.t)
              return (
                (t.strokeStyle = e.c || "#1f2430"),
                (t.lineWidth = e.w || 4),
                t.strokeRect(e.x, e.y, e.x2 - e.x, e.y2 - e.y),
                void t.restore()
              );
            if ("line" === e.t)
              return (
                (t.strokeStyle = e.c || "#1f2430"),
                (t.lineWidth = e.w || 4),
                t.beginPath(),
                t.moveTo(e.x, e.y),
                t.lineTo(e.x2, e.y2),
                t.stroke(),
                void t.restore()
              );
            var n = e.p || [];
            if (n.length < 2) t.restore();
            else {
              ("hi" === e.t
                ? ((t.globalAlpha = 0.32),
                  (t.strokeStyle = e.c || "#d97706"),
                  (t.lineWidth = 5 * (e.w || 4)))
                : ((t.strokeStyle = e.e
                    ? "dark" === s
                      ? "#161b26"
                      : "#ffffff"
                    : e.c || "#1f2430"),
                  (t.lineWidth = e.e ? 4 * (e.w || 4) : e.w || 4)),
                t.beginPath(),
                t.moveTo(n[0], n[1]));
              for (var i = 2; i < n.length; i += 2) t.lineTo(n[i], n[i + 1]);
              (t.stroke(), t.restore());
            }
          }),
            _lbLaser &&
              (t.save(),
              t.beginPath(),
              t.arc(_lbLaser[0], _lbLaser[1], 14, 0, 2 * Math.PI),
              (t.fillStyle = "rgba(239,68,68,0.28)"),
              t.fill(),
              t.beginPath(),
              t.arc(_lbLaser[0], _lbLaser[1], 6, 0, 2 * Math.PI),
              (t.fillStyle = "#ef4444"),
              t.fill(),
              t.restore()));
        }
      }
      function lbSyncSchedule() {
        (clearTimeout(_lbFlushT), (_lbFlushT = setTimeout(lbSyncNow, 240)));
      }
      function lbSyncNow() {
        isT &&
          _lbCls &&
          !_lbRecOnly &&
          fs
            .collection("classes")
            .doc(_lbCls)
            .collection("board")
            .doc("live")
            .set({
              cls: _lbCls,
              active: !0,
              pg: _lbPg,
              pages: JSON.stringify(_lbPages),
              audio: _lbAudOn,
              laser: _lbLaser || null,
              poll: _lbPoll || null,
              startTs: _lbStartTs || Date.now(),
              ts: Date.now(),
            })
            .catch(function () {});
      }
      function lbPt(e) {
        var t = $("lb_cv"),
          n = t.getBoundingClientRect();
        return [
          Math.round(((e.clientX - n.left) * t.width) / n.width),
          Math.round(((e.clientY - n.top) * t.height) / n.height),
        ];
      }
      async function lbLaunchPoll() {
        if (isT)
          if (_lbPoll)
            (await uiConfirm("Close current live poll?")) &&
              ((_lbPoll = null), renderPollBox(), lbSyncNow());
          else {
            var e = await uiPrompt(
              "Poll question (students get A / B / C / D):",
              "Which option is correct?",
            );
            e &&
              ((_lbPoll = { id: String(Date.now()), q: e }),
              (_lbPollVotes = {}),
              renderPollBox(),
              lbSyncNow());
          }
      }
      async function lbVote(e) {
        if (!isT && _lbPoll && me) {
          ((_lbMyVote = e), renderPollBox());
          try {
            await fs
              .collection("rtc")
              .doc(_lbCls + "_" + me._id)
              .set(
                {
                  sid: me._id,
                  name: me.name,
                  cls: _lbCls,
                  pollId: _lbPoll.id,
                  pollAns: e,
                },
                { merge: !0 },
              );
          } catch (e) {}
        }
      }
      function renderPollBox() {
        var e = $("lb_poll_box");
        if (e)
          if (_lbPoll) {
            var t = ["A", "B", "C", "D"],
              n = 0;
            (t.forEach(function (e) {
              n += _lbPollVotes[e] || 0;
            }),
              (e.innerHTML =
                '<div class="lb-poll"><div class="row" style="margin-bottom:8px"><b>📊 Live Poll</b>' +
                (isT
                  ? '<button class="s" style="min-height:26px;padding:2px 8px" onclick="lbLaunchPoll()">Close</button>'
                  : "") +
                '</div><div style="font-size:.86rem;margin-bottom:8px">' +
                esc(_lbPoll.q) +
                "</div>" +
                t
                  .map(function (e) {
                    var t = _lbPollVotes[e] || 0,
                      i = n ? Math.round((100 * t) / n) : 0;
                    return (
                      '<button class="' +
                      (_lbMyVote === e ? "" : "s") +
                      '" style="width:100%;margin-top:5px;min-height:32px;padding:4px 10px;display:flex;justify-content:space-between" onclick="lbVote(\'' +
                      e +
                      "')\"><span>Option " +
                      e +
                      "</span><span>" +
                      (isT || _lbMyVote ? i + "% (" + t + ")" : "Tap") +
                      "</span></button>"
                    );
                  })
                  .join("") +
                "</div>"));
          } else e.innerHTML = "";
      }
      function toggleLbChat() {
        _lbChatOpen = !_lbChatOpen;
        var e = $("lb_chat");
        e && e.classList.toggle("on", _lbChatOpen);
      }
      async function sendLbChat() {
        var e = $("lb_cin");
        if (e) {
          var t = e.value.trim();
          if (t) {
            e.value = "";
            try {
              await fs.collection("doubts").add({
                cls: _lbCls,
                sid: isT ? "TEACHER" : me._id,
                name: isT ? "Teacher" : me.name,
                q: t,
                liveChat: !0,
                ts: Date.now(),
              });
            } catch (e) {
              toast("Could not send");
            }
          }
        }
      }
      function startLbChatListen() {
        (_lbChatUnsub && _lbChatUnsub(),
          (_lbChatUnsub = fs
            .collection("doubts")
            .where("cls", "==", _lbCls)
            .onSnapshot(
              function (e) {
                var t = $("lb_chat_msgs");
                if (t) {
                  var n = e.docs
                    .map(function (e) {
                      return e.data();
                    })
                    .filter(function (e) {
                      return e.liveChat && e.ts >= _lbStartTs - 36e5;
                    })
                    .sort(function (e, t) {
                      return e.ts - t.ts;
                    })
                    .slice(-40);
                  ((t.innerHTML = n.length
                    ? n
                        .map(function (e) {
                          return (
                            '<div class="lb-cmsg"><b style="color:' +
                            ("TEACHER" === e.sid ? "#d8b872" : "#93c5fd") +
                            '">' +
                            esc(e.name) +
                            '</b><div style="margin-top:2px">' +
                            esc(e.q) +
                            "</div></div>"
                          );
                        })
                        .join("")
                    : '<p class="mu" style="text-align:center;margin:20px 0">Ask doubts here during the live class</p>'),
                    (t.scrollTop = t.scrollHeight));
                }
              },
              function () {},
            )));
      }
      async function getMicStream() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
          throw new Error("Mic API unavailable in this APK/browser");
        return await navigator.mediaDevices.getUserMedia({
          audio: !0,
          video: !1,
        });
      }
      async function toggleLiveAudio() {
        if (isT) {
          var e =
            _lbStream &&
            _lbStream.getAudioTracks().filter(function (e) {
              return "live" === e.readyState;
            });
          if (e && e.length)
            return (
              (_lbAudOn = !_lbAudOn),
              e.forEach(function (e) {
                e.enabled = _lbAudOn;
              }),
              lbRenderTools(),
              void lbSyncNow()
            );
          _lbStream = null;
          try {
            if (
              ((_lbStream = await getMicStream()),
              (_lbAudOn = !0),
              _lbAc && _lbDest)
            )
              try {
                _lbAc.createMediaStreamSource(_lbStream).connect(_lbDest);
              } catch (e) {}
            (lbRenderTools(), lbSyncNow(), _lbRecOnly || startTeacherRtc());
          } catch (e) {
            alert(
              "Microphone could not start: " +
                (e.message || e.name || "Permission denied") +
                ".\n\nIf you are inside the Android APK, update AndroidManifest.xml & MainActivity.java and rebuild the APK — OR open the app link in Chrome browser.",
            );
          }
        }
      }
      function startTeacherRtc() {
        (_lbRtcUnsub && _lbRtcUnsub(),
          (_lbRtcUnsub = fs
            .collection("rtc")
            .where("cls", "==", _lbCls)
            .onSnapshot(function (e) {
              var t = [],
                n = {};
              (e.docs.forEach(function (e) {
                var i = e.data(),
                  a = e.id;
                if (
                  (i.hand && t.push(i.name || i.sid),
                  _lbPoll &&
                    i.pollId === _lbPoll.id &&
                    i.pollAns &&
                    (n[i.pollAns] = (n[i.pollAns] || 0) + 1),
                  (function () {
                    if (i.offer && !i.answer && _lbStream && !_lbAnswering[a]) {
                      _lbAnswering[a] = 1;
                      if (_lbPeers[a]) {
                        try {
                          _lbPeers[a].close();
                        } catch (x) {}
                        delete _lbPeers[a];
                      }
                      handleStudentOffer(a, i.offer);
                    }
                  })(),
                  i.sIce &&
                    _lbPeers[a] &&
                    _lbPeers[a]._iceDone !== i.sIce.length)
                ) {
                  var s = i.sIce.slice(_lbPeers[a]._iceDone || 0);
                  ((_lbPeers[a]._iceDone = i.sIce.length),
                    s.forEach(function (e) {
                      try {
                        _lbPeers[a].addIceCandidate(
                          new RTCIceCandidate(JSON.parse(e)),
                        );
                      } catch (e) {}
                    }));
                }
              }),
                (_lbPollVotes = n),
                renderPollBox());
              var i = $("lb_aud_st");
              (i && (i.textContent = t.length ? "✋ " + t.join(", ") : ""),
                lbRenderTools());
            })));
      }
      async function handleStudentOffer(e, t) {
        try {
          var n = new RTCPeerConnection(RTC_CFG);
          ((_lbPeers[e] = n),
            (n._iceDone = 0),
            _lbStream.getTracks().forEach(function (e) {
              n.addTrack(e, _lbStream);
            }));
          var i = [];
          ((n.onicecandidate = function (t) {
            t.candidate &&
              (i.push(JSON.stringify(t.candidate)),
              fs
                .collection("rtc")
                .doc(e)
                .update({ tIce: i })
                .catch(function () {}));
          }),
            (n.onconnectionstatechange = function () {
              ("failed" !== n.connectionState &&
                "closed" !== n.connectionState) ||
                (delete _lbPeers[e], lbRenderTools());
            }),
            await n.setRemoteDescription(
              new RTCSessionDescription(JSON.parse(t)),
            ));
          var a = await n.createAnswer();
          (await n.setLocalDescription(a),
            await fs
              .collection("rtc")
              .doc(e)
              .update({ answer: JSON.stringify(a), tIce: i }),
            lbRenderTools());
        } catch (t) {
          delete _lbPeers[e];
        } finally {
          delete _lbAnswering[e];
        }
      }
      async function startStudentRtc() {
        _lbRtcUnsub && _lbRtcUnsub();
        var e = _lbCls + "_" + me._id,
          t = new RTCPeerConnection(RTC_CFG);
        _lbPeers[e] = t;
        var n = [],
          i = 0;
        (t.addTransceiver("audio", { direction: "recvonly" }),
          (t.ontrack = function (e) {
            var t = $("lb_audio");
            t &&
              e.streams[0] &&
              ((t.srcObject = e.streams[0]), t.play().catch(function () {}));
          }),
          (t.onicecandidate = function (t) {
            t.candidate &&
              (n.push(JSON.stringify(t.candidate)),
              fs
                .collection("rtc")
                .doc(e)
                .set(
                  { sid: me._id, name: me.name, cls: _lbCls, sIce: n },
                  { merge: !0 },
                )
                .catch(function () {}));
          }));
        var a = await t.createOffer();
        (await t.setLocalDescription(a),
          await fs
            .collection("rtc")
            .doc(e)
            .set({
              sid: me._id,
              name: me.name,
              cls: _lbCls,
              offer: JSON.stringify(a),
              answer: "",
              sIce: n,
              tIce: [],
              hand: !1,
              ts: Date.now(),
            }),
          (_lbRtcUnsub = fs
            .collection("rtc")
            .doc(e)
            .onSnapshot(async function (e) {
              if (e.exists) {
                var n = e.data();
                if (n.answer && !t.currentRemoteDescription)
                  try {
                    await t.setRemoteDescription(
                      new RTCSessionDescription(JSON.parse(n.answer)),
                    );
                  } catch (e) {}
                if (n.tIce && n.tIce.length > i) {
                  var a = n.tIce.slice(i);
                  ((i = n.tIce.length),
                    a.forEach(function (e) {
                      try {
                        t.addIceCandidate(new RTCIceCandidate(JSON.parse(e)));
                      } catch (e) {}
                    }));
                }
              }
            })));
      }
      function toggleStuMute() {
        _lbMuted = !_lbMuted;
        var e = $("lb_audio");
        (e && (e.muted = _lbMuted), lbRenderTools());
      }
      async function toggleStuHand() {
        if (((_lbHand = !_lbHand), lbRenderTools(), me))
          try {
            await fs
              .collection("rtc")
              .doc(_lbCls + "_" + me._id)
              .set(
                { sid: me._id, name: me.name, cls: _lbCls, hand: _lbHand },
                { merge: !0 },
              );
          } catch (e) {}
      }
      async function openLiveBoard(e, t) {
        (pushNav(),
          (_lbOpen = !0),
          (_lbRecOnly = !!t),
          (_lbCls = e),
          (_lbHand = !1),
          (_lbMuted = !1),
          (_lbChatOpen = !1),
          (_lbPoll = null),
          (_lbMyVote = ""),
          $("liveboard").classList.add("on"),
          $("lb_chat") && $("lb_chat").classList.remove("on"),
          ($("lb_title").textContent =
            "Class " + e + (_lbRecOnly ? " (Record Only)" : "")));
        var n = $("liveboard").querySelector(".lb-live-pill");
        if (
          (n &&
            (n.innerHTML =
              '<i class="lb-dot"></i>' +
              (_lbRecOnly ? "REC " : "LIVE ") +
              '<span id="lb_timer">00:00</span>'),
          clearInterval(_lbTimerId),
          (_lbTimerId = setInterval(lbTick, 1e3)),
          _lbRecOnly || startLbChatListen(),
          isT)
        ) {
          var i = _lbRecOnly
            ? null
            : S.board.find(function (t) {
                return "live" === t._id && t.cls === e;
              });
          if (
            ((_lbStartTs = i && i.active && i.startTs ? i.startTs : Date.now()),
            i && i.pages)
          )
            try {
              ((_lbPages = JSON.parse(i.pages)), (_lbPg = i.pg || 0));
            } catch (e) {
              ((_lbPages = [{ bg: "blank", st: [] }]), (_lbPg = 0));
            }
          else ((_lbPages = [{ bg: "blank", st: [] }]), (_lbPg = 0));
          if ((lbTick(), lbPaint(), !_lbStream))
            try {
              ((_lbStream = await getMicStream()),
                (_lbAudOn = !0),
                _lbRecOnly || startTeacherRtc());
            } catch (e) {
              ((_lbAudOn = !1),
                toast("Mic off — tap 🎙️ Mic or open in Chrome"));
            }
          (startAutoRec(), lbRenderTools(), lbSyncNow());
        } else
          (me &&
            fs
              .collection("attendance")
              .doc("liveboard_" + _lbCls + "_" + me._id)
              .set(
                {
                  lid: "liveboard_" + _lbCls,
                  sid: me._id,
                  name: me.name,
                  cls: me.cls,
                  month: curM(),
                  ts: Date.now(),
                },
                { merge: !0 },
              )
              .catch(function () {}),
            (_lbPages = [{ bg: "blank", st: [] }]),
            (_lbPg = 0),
            (_lbStartTs = Date.now()),
            lbTick(),
            lbPaint(),
            lbRenderTools(),
            _lbUnsub && _lbUnsub(),
            (_lbUnsub = fs
              .collection("classes")
              .doc(e)
              .collection("board")
              .doc("live")
              .onSnapshot(function (e) {
                if (e.exists) {
                  var t = e.data();
                  if (!t.active)
                    return (
                      toast("Teacher ended the live class"),
                      void closeLiveBoard()
                    );
                  (t.startTs && (_lbStartTs = t.startTs),
                    (_lbLaser = t.laser || null),
                    (_lbPoll = t.poll || null));
                  try {
                    ((_lbPages = JSON.parse(t.pages || "[]") || [
                      { bg: "blank", st: [] },
                    ]),
                      (_lbPg = Math.min(_lbPages.length - 1, t.pg || 0)));
                  } catch (e) {}
                  (lbPaint(), lbRenderTools(), renderPollBox());
                  var n = $("lb_aud_st");
                  (n &&
                    (n.textContent = t.audio ? "🎙️ Audio ON" : "🔇 Mic muted"),
                    t.audio &&
                      !_lbPeers[_lbCls + "_" + me._id] &&
                      startStudentRtc().catch(function () {}));
                }
              })));
      }
      function closeLiveBoard() {
        if (
          ((_lbOpen = !1),
          clearInterval(_lbTimerId),
          clearInterval(_lbKeepT),
          _lbRec && "recording" === _lbRec.state)
        )
          try {
            _lbRec.stop();
          } catch (e) {}
        ((_lbRec = null),
          $("liveboard").classList.remove("on"),
          _lbUnsub && (_lbUnsub(), (_lbUnsub = null)),
          _lbRtcUnsub && (_lbRtcUnsub(), (_lbRtcUnsub = null)),
          _lbChatUnsub && (_lbChatUnsub(), (_lbChatUnsub = null)),
          _lbStream &&
            (_lbStream.getTracks().forEach(function (e) {
              e.stop();
            }),
            (_lbStream = null)),
          (_lbAudOn = !1),
          (_lbLaser = null),
          (_lbPoll = null),
          Object.keys(_lbPeers).forEach(function (e) {
            try {
              _lbPeers[e].close();
            } catch (e) {}
          }),
          (_lbPeers = {}));
        var e = $("lb_audio");
        e && (e.srcObject = null);
        if (!isT && me && _lbCls)
          try {
            fs.collection("rtc")
              .doc(_lbCls + "_" + me._id)
              .set(
                {
                  sid: me._id,
                  cls: _lbCls,
                  offer: "",
                  answer: "",
                  sIce: [],
                  tIce: [],
                },
                { merge: !0 },
              )
              .catch(function () {});
          } catch (x) {}
      }
      !(function () {
        var e = $("lb_cv");
        function t() {
          _lbDraw &&
            ((_lbDraw = !1),
            (_lbCur = null),
            "laser" === _lbTool
              ? setTimeout(function () {
                  ((_lbLaser = null), lbPaint(), lbSyncNow());
                }, 900)
              : lbSyncNow());
        }
        e &&
          (e.addEventListener("pointerdown", async function (t) {
            if (isT && _lbOpen) {
              t.preventDefault();
              var n = lbPt(t);
              if ("text" !== _lbTool) {
                if (
                  (e.setPointerCapture(t.pointerId),
                  (_lbDraw = !0),
                  "laser" === _lbTool)
                )
                  return ((_lbLaser = n), lbPaint(), void lbSyncSchedule());
                if (((_lbRedo = []), "rect" === _lbTool || "line" === _lbTool))
                  return (
                    (_lbCur = {
                      t: _lbTool,
                      c: _lbCol,
                      w: _lbSz,
                      x: n[0],
                      y: n[1],
                      x2: n[0],
                      y2: n[1],
                    }),
                    _lbPages[_lbPg].st.push(_lbCur),
                    void lbPaint()
                  );
                ((_lbCur = {
                  t: _lbTool,
                  c: _lbCol,
                  w: _lbSz,
                  e: "er" === _lbTool ? 1 : 0,
                  p: [n[0], n[1]],
                }),
                  _lbPages[_lbPg].st.push(_lbCur),
                  lbPaint());
              } else {
                var i = await uiPrompt("Type text to place on board:", "");
                i &&
                  ((_lbRedo = []),
                  _lbPages[_lbPg].st.push({
                    t: "text",
                    c: _lbCol,
                    w: _lbSz,
                    x: n[0],
                    y: n[1],
                    txt: i,
                  }),
                  lbPaint(),
                  lbSyncNow());
              }
            }
          }),
          e.addEventListener("pointermove", function (t) {
            if (_lbDraw) {
              t.preventDefault();
              var n = lbPt(t);
              if ("laser" === _lbTool)
                return ((_lbLaser = n), lbPaint(), void lbSyncSchedule());
              if (_lbCur) {
                if ("rect" === _lbTool || "line" === _lbTool)
                  return (
                    (_lbCur.x2 = n[0]),
                    (_lbCur.y2 = n[1]),
                    lbPaint(),
                    void lbSyncSchedule()
                  );
                var i = _lbCur.p,
                  a = i[i.length - 2],
                  s = i[i.length - 1];
                if (!(Math.abs(n[0] - a) + Math.abs(n[1] - s) < 2)) {
                  i.push(n[0], n[1]);
                  var o =
                      e.getContext("2d", { desynchronized: !0 }) ||
                      e.getContext("2d"),
                    r = (_lbPages[_lbPg] && _lbPages[_lbPg].bg) || "blank";
                  (o.save(),
                    (o.lineCap = "round"),
                    (o.lineJoin = "round"),
                    "hi" === _lbCur.t
                      ? ((o.globalAlpha = 0.14),
                        (o.strokeStyle = _lbCur.c || "#d97706"),
                        (o.lineWidth = 5 * (_lbCur.w || 4)))
                      : ((o.strokeStyle = _lbCur.e
                          ? "dark" === r
                            ? "#161b26"
                            : "#ffffff"
                          : _lbCur.c || "#1f2430"),
                        (o.lineWidth = _lbCur.e
                          ? 4 * (_lbCur.w || 4)
                          : _lbCur.w || 4)),
                    o.beginPath(),
                    o.moveTo(a, s),
                    o.lineTo(n[0], n[1]),
                    o.stroke(),
                    o.restore(),
                    lbSyncSchedule());
                }
              }
            }
          }),
          e.addEventListener("pointerup", t),
          e.addEventListener("pointercancel", t));
      })();
      var _lbRecMime = "video/webm",
        _lbKeepT = 0,
        _lbRecBytes = 0,
        _lbRecCv = null,
        _lbRecStart = 0;
      function startAutoRec() {
        try {
          if (_lbRec && "recording" === _lbRec.state) return;
          var e = $("lb_cv");
          if (!e || !window.MediaRecorder)
            return void alert(
              "Video recording is not supported on this device.",
            );
          (lbPaint(),
            ((_lbRecCv = document.createElement("canvas")).width = 900),
            (_lbRecCv.height = 600));
          var t = _lbRecCv.getContext("2d");
          if ((t.drawImage(e, 0, 0, 900, 600), !_lbRecCv.captureStream))
            return void alert(
              "Canvas capture is not supported on this device.",
            );
          var n = _lbRecCv.captureStream(10).getVideoTracks().slice();
          _lbStream &&
            _lbStream.getAudioTracks().length &&
            (n = n.concat(_lbStream.getAudioTracks().slice()));
          for (
            var i = new MediaStream(n),
              a = _lbStream
                ? [
                    "video/webm;codecs=vp8,opus",
                    "video/webm;codecs=vp9,opus",
                    "video/webm",
                    "video/mp4",
                  ]
                : ["video/webm;codecs=vp8", "video/webm", "video/mp4"],
              s = "",
              o = 0;
            o < a.length;
            o++
          )
            try {
              if (MediaRecorder.isTypeSupported(a[o])) {
                s = a[o];
                break;
              }
            } catch (e) {}
          ((_lbRecMime = s || "video/webm"),
            (_lbRecChunks = []),
            (_lbRecBytes = 0),
            (_lbRecStart = Date.now()));
          try {
            _lbRec = s
              ? new MediaRecorder(i, { mimeType: s, videoBitsPerSecond: 65e4 })
              : new MediaRecorder(i);
          } catch (e) {
            ((_lbRec = new MediaRecorder(i)),
              (_lbRecMime = _lbRec.mimeType || "video/webm"));
          }
          ((_lbRec.ondataavailable = function (e) {
            if (e.data && e.data.size > 0) {
              (_lbRecChunks.push(e.data), (_lbRecBytes += e.data.size));
              var t = $("lb_rec_st");
              t && (t.textContent = "⏺ " + fmtBytes(_lbRecBytes));
            }
          }),
            _lbRec.start(1e3),
            clearInterval(_lbKeepT));
          var r = 0;
          _lbKeepT = setInterval(function () {
            if (_lbOpen && _lbRecCv)
              try {
                (t.drawImage(e, 0, 0, 900, 600),
                  (r ^= 1),
                  (t.fillStyle = r
                    ? "rgba(255,255,255,0.04)"
                    : "rgba(0,0,0,0.04)"),
                  t.fillRect(0, 0, 2, 2));
              } catch (e) {}
          }, 100);
        } catch (e) {
          alert("Could not start recording: " + (e.message || e));
        }
      }
      function stopAutoRec() {
        return (
          clearInterval(_lbKeepT),
          new Promise(function (e) {
            if (_lbRec && "inactive" !== _lbRec.state) {
              var t = !1,
                n = setTimeout(function () {
                  if (!t) {
                    t = !0;
                    var n = _lbRecChunks.length
                      ? new Blob(_lbRecChunks, {
                          type: _lbRecMime || "video/webm",
                        })
                      : null;
                    ((_lbRec = null), e(n));
                  }
                }, 3e3);
              _lbRec.onstop = function () {
                if (!t) {
                  ((t = !0), clearTimeout(n));
                  var i = new Blob(_lbRecChunks, {
                    type: _lbRecMime || "video/webm",
                  });
                  ((_lbLastBlob = i),
                    (_lbRec = null),
                    (_lbRecChunks = []),
                    e(i));
                }
              };
              try {
                _lbRec.requestData && _lbRec.requestData();
              } catch (e) {}
              try {
                _lbRec.stop();
              } catch (i) {
                t || ((t = !0), clearTimeout(n), e(null));
              }
            } else
              e(
                _lbRecChunks.length
                  ? new Blob(_lbRecChunks, { type: _lbRecMime || "video/webm" })
                  : null,
              );
          })
        );
      }
      async function lbShareYt() {
        var e = _lbLastBlob;
        if (
          (!e &&
            _lbRec &&
            "recording" === _lbRec.state &&
            (await uiConfirm(
              "Stop current recording and share it to YouTube?",
            )) &&
            ((e = await stopAutoRec()), startAutoRec()),
          e && e.size > 0)
        ) {
          var t = "SS-Class-" + (_lbCls || "Live") + ".webm",
            n = new File([e], t, { type: "video/webm" });
          if (navigator.canShare && navigator.canShare({ files: [n] }))
            try {
              return void (await navigator.share({
                files: [n],
                title: "SS Class " + _lbCls + " Live Lecture",
              }));
            } catch (e) {}
          var i = document.createElement("a");
          ((i.href = URL.createObjectURL(e)), (i.download = t), i.click());
        }
        window.open("https://studio.youtube.com", "_blank", "noopener,noreferrer");
      }
      async function endLiveClass() {
        if (isT && _lbCls) {
          var e = _lbCls,
            t = _lbRecOnly;
          if (!t)
            try {
              await fs
                .collection("classes")
                .doc(e)
                .collection("board")
                .doc("live")
                .set(
                  {
                    cls: e,
                    active: !1,
                    audio: !1,
                    laser: null,
                    poll: null,
                    ts: Date.now(),
                  },
                  { merge: !0 },
                );
            } catch (e) {}
          var n = await stopAutoRec();
          if ((closeLiveBoard(), n && n.size > 100)) {
            var i = /mp4/i.test(n.type || "") ? "mp4" : "webm",
              a = document.createElement("div");
            ((a.className = "c"),
              (a.style.cssText =
                "position:fixed;left:16px;right:16px;bottom:80px;z-index:120;text-align:center;border-left:4px solid var(--ok)"),
              (a.innerHTML =
                "<b>Uploading recorded class (" +
                fmtBytes(n.size) +
                ')...</b><div id="lb_prog" class="mu" style="margin-top:4px">Starting upload...</div>'),
              document.body.appendChild(a));
            try {
              var s = _lbRecStart
                  ? Math.max(1, Math.round((Date.now() - _lbRecStart) / 1e3))
                  : 0,
                o = await uploadFile(
                  n,
                  "live-" + e + "-" + Date.now() + "." + i,
                  "lb_prog",
                ),
                r = new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                });
              (await fs
                .collection("classes")
                .doc(e)
                .collection("rec")
                .add({
                  cls: e,
                  title: "Class " + e + (t ? " Lecture" : " Live") + " · " + r,
                  link: o,
                  file: "live." + i,
                  bytes: n.size || 0,
                  dur: s,
                  tier: "plus",
                  ts: Date.now(),
                }),
                a.remove(),
                toast("Recorded class saved to Recorded tab! 🎬"));
            } catch (e) {
              (a.remove(),
                alert(
                  "Auto-upload failed: " +
                    (e.message || "Check internet or file size (<100MB)") +
                    ".",
                ));
            }
          } else
            alert(
              "Recording was empty. Draw on the board or turn on Mic before saving.",
            );
        }
      }
      var _aiOpen = !1,
        _aiImgB64 = "",
        _aiImgMime = "",
        _aiHist = [
          {
            r: "b",
            t: "Namaste! Ami **Krish** 👽, tomar SS Class 2.0-er 24/7 Smart AI Tutor.\nPhysics, Math, Chemistry, English ba App-er jekono proshno koro — chaile **📷 Photo** tuleo pathate paro!",
          },
        ];
      async function saveAiKey() {
        var e = $("ai_key_inp") ? $("ai_key_inp").value.trim() : "";
        try {
          (await fs
            .collection("settings")
              .doc("private")
              .set({ aiKey: e }, { merge: !0 }),
            alert(
              e ? "Krish Smart Gemini AI activated! 👽" : "Gemini key removed",
            ));
        } catch (e) {
          alert("Could not save key");
        }
      }
      async function setAiKeyFromChat() {
        var e = await uiPrompt(
          "Paste your Gemini API Key from Google AI Studio:",
          cfg().aiKey || "",
        );
        if (null !== e)
          try {
            (await fs
              .collection("settings")
              .doc("private")
              .set({ aiKey: e.trim() }, { merge: !0 }),
              toast(
                e.trim() ? "Krish Smart AI Activated! 👽" : "API Key cleared",
              ));
          } catch (e) {
            alert("Could not save key");
          }
      }
      function openAi() {
        (pushNav(),
          (_aiOpen = !0),
          $("aibox").classList.add("on"),
          renderAiMsgs(),
          setTimeout(function () {
            $("ai_inp") && $("ai_inp").focus();
          }, 80));
      }
      function closeAi() {
        ((_aiOpen = !1), $("aibox").classList.remove("on"));
      }
      function clearAi() {
        ((_aiHist = [_aiHist[0]]), clearAiImg(), renderAiMsgs());
      }
      function clearAiImg() {
        ((_aiImgB64 = ""),
          (_aiImgMime = ""),
          $("ai_img") && ($("ai_img").value = ""),
          $("ai_img_prev") &&
            ($("ai_img_prev").classList.add("hide"),
            ($("ai_img_prev").textContent = "")));
      }
      function onAiImg(e) {
        var t = e && e.files && e.files[0];
        if (t) {
          var n = new FileReader();
          ((n.onload = function () {
            var e = String(n.result || "").split(",");
            ((_aiImgMime = t.type || "image/jpeg"),
              (_aiImgB64 = e[1] || ""),
              $("ai_img_prev") &&
                (($("ai_img_prev").textContent =
                  "📷 Photo attached: " +
                  t.name +
                  " (Type question or tap Send)"),
                $("ai_img_prev").classList.remove("hide")));
          }),
            n.readAsDataURL(t));
        }
      }
      function fmtAiText(e) {
        var t = esc(e || "");
        return (t = t.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")).replace(
          /`([^`]+)`/g,
          '<code style="background:rgba(176,141,76,.15);padding:1px 5px;border-radius:4px">$1</code>',
        );
      }
      function renderAiMsgs() {
        var e = $("ai_msgs");
        if (e) {
          var t =
            isT && !cfg().aiKey
              ? '<div class="c" style="margin-bottom:8px;border-left:4px solid var(--ac)"><b>🔑 Connect Krish AI Brain</b><p class="mu" style="margin:4px 0 8px">Paste your free Google AI Studio key so Krish can solve any question.</p><button onclick="setAiKeyFromChat()">Paste API Key</button></div>'
              : "";
          ((e.innerHTML =
            t +
            _aiHist
              .map(function (e, t) {
                var n = e.img
                    ? '<div style="font-size:.78rem;opacity:.8;margin-bottom:4px">📷 [Photo attached]</div>'
                    : "",
                  i = e.askT
                    ? '<div style="margin-top:8px"><button class="s" style="min-height:30px;padding:4px 10px;font-size:.78rem" onclick="aiToDoubt(\'' +
                      qa(e.askT) +
                      "')\">📩 Send to Teacher</button></div>"
                    : "",
                  a =
                    "b" === e.r && t > 0 && !e.askT
                      ? '<div style="margin-top:6px;text-align:right"><button class="s" style="min-height:24px;padding:2px 8px;font-size:.72rem" onclick="copyAi(' +
                        t +
                        ')">Copy</button></div>'
                      : "";
                return (
                  '<div class="ai-m ' +
                  e.r +
                  '">' +
                  n +
                  fmtAiText(e.t) +
                  i +
                  a +
                  "</div>"
                );
              })
              .join("")),
            (e.scrollTop = e.scrollHeight));
        }
      }
      function copyAi(e) {
        var t = _aiHist[e];
        t &&
          navigator.clipboard &&
          navigator.clipboard
            .writeText(t.t)
            .then(function () {
              toast("Copied ✓");
            })
            .catch(function () {});
      }
      async function aiToDoubt(e) {
        if (!isT && me)
          try {
            (await fs.collection("doubts").add({
              cls: me.cls,
              sid: me._id,
              name: me.name,
              q: e,
              ts: Date.now(),
            }),
              toast("Sent to Teacher in Doubts tab ✓"));
          } catch (e) {
            toast("Could not send");
          }
      }
      function aiAsk(e) {
        ($("ai_inp") && ($("ai_inp").value = e), sendAi());
      }
      function aiLocalReply(e) {
        var t = e.toLowerCase().trim();
        if (/^(calc|solve|=)?\s*[0-9.+\-*/()%\s^]{3,}$/.test(t))
          try {
            var n = t
                .replace(/^(calc|solve|=)/, "")
                .replace(/\^/g, "**")
                .trim(),
              i = Function('"use strict";return (' + n + ")")();
            if ("number" == typeof i && isFinite(i))
              return "🧮 Answer: **" + i + "**";
          } catch (e) {}
        if (
          /\b(fee|due|pay|payment|taka|tier|member|membership|free|plus|premium|elite)\b/.test(
            t,
          )
        ) {
          if (isT)
            return "Teacher Panel-er **Fees** tab theke sob student-er due, Elite fee, ar payment confirmation manage kora jay.";
          var a = tierOfStu(me),
            s = dueOf(me),
            o = eliteFeeAmt();
          return (
            "Tomar current membership: **" +
            tierBadge(a) +
            " " +
            tierName(a) +
            "**\n" +
            ("free" === me.tier
              ? "Tumi ekhon Free account-e acho. Coaching-e join korle teacher tomake Plus 🥈 kore deben."
              : s > 0
                ? "Tomar regular due ache: **₹" +
                  inr(s) +
                  "**. Home-er Total due card theke pay korlei automatic **Premium 🏅** hoye jabe!"
                : "Tomar sob regular fee clear ache (**Premium 🏅**)!") +
            (isEliteOn() && o > 0 && "elite" !== a && "free" !== me.tier
              ? "\nElite upgrade fee: **₹" +
                inr(o) +
                "/mo** (Fees tab ba payment-er somoy Add Elite tick diye unlock koro)."
              : "")
          );
        }
        if (
          /\b(next class|live class|homework|hw|attendance|my study|test|exam|result|score)\b/.test(
            t,
          ) &&
          !/quiz|mcq|practice/.test(t)
        ) {
          var r = sorted(
              mine(S.live).filter(function (e) {
                return !ended(e);
              }),
              "when",
              1,
            )[0],
            l = S.board.find(function (e) {
              return (isT || e.cls === me.cls) && e.active;
            });
          if (isT)
            return (
              (l ? "🔴 In-App Live Class active ache!\n" : "") +
              (r
                ? "Next scheduled class: **" + r.title + "**"
                : "Kono scheduled class nei.")
            );
          var c = pendHw(),
            d = S.attendance.filter(function (e) {
              return e.month === curM();
            }).length,
            u = S.results
              .slice(-3)
              .map(function (e) {
                return e.title + ": " + e.score + "/" + e.total;
              })
              .join(" · ");
          return (
            (l
              ? "🔴 Ekhon In-App Live Class cholche! Live tab theke Join koro.\n"
              : "") +
            (r
              ? "📅 Next class: **" +
                r.title +
                "** (" +
                (r.when || "").replace("T", " ") +
                ")\n"
              : "📅 Kono upcoming scheduled class nei.\n") +
            "📝 Pending Homework: **" +
            c +
            "** · ✅ Attendance this month: **" +
            d +
            "**" +
            (u ? "\n📊 Recent Scores: " + u : "")
          );
        }
        return /\b(offline|download|device lock|password|app help|block|birthday|profile)\b/.test(
          t,
        )
          ? "**App Help Guide:**\n• **Offline Study:** PDF ba uploaded video-r pase **Save Offline** tap korle app-er bhetore save hobe (net charai Offline Saved tile theke dekha jabe).\n• **Device Lock:** Prothom login-ei ID sei phone-e lock hoy; notun phone-e khulte hole teacher-ke unlock korte bolo.\n• **Profile & Photo:** Drawer (☰) → Edit Profile & Photo theke update koro."
          : "";
      }
      function buildAiContext() {
        if (isT)
          return "User is the Teacher of SS Class 2.0 (Classes IX-XII, Physics & Science coaching).";
        var e = tierOfStu(me),
          t = mine(S.mat)
            .slice(0, 8)
            .map(function (e) {
              return e.subject + ": " + e.title;
            })
            .join("; ");
        return (
          "Student: " +
          me.name +
          ", Class " +
          me.cls +
          ", Membership: " +
          tierName(e) +
          ". Study materials: " +
          (t || "none") +
          "."
        );
      }
      async function sendAi() {
        var e = $("ai_inp");
        if (e) {
          var t = e.value.trim();
          if (t || _aiImgB64) {
            (!t &&
              _aiImgB64 &&
              (t =
                "Please read this photo and solve the question step-by-step."),
              (e.value = ""));
            var n = _aiImgB64,
              i = _aiImgMime;
            if ((clearAiImg(), _aiHist.push({ r: "u", t: t, img: !!n }), !n)) {
              var a = aiLocalReply(t);
              if (a)
                return (_aiHist.push({ r: "b", t: a }), void renderAiMsgs());
            }
            var s = cfg().aiKey || "";
            if (!s)
              return (
                _aiHist.push({
                  r: "b",
                  t: "Full AI brain chalu korte Teacher Panel → **Fees → Controls → 👽 Krish AI Bot**-e ekta free Gemini API key (`aistudio.google.com`) paste korle Krish sob subject-er proshno o photo solve korte parbe! Ekhon chaile proshno-ta Teacher-ke pathate paro:",
                  askT: isT ? "" : t,
                }),
                void renderAiMsgs()
              );
            (_aiHist.push({ r: "b", t: "Thinking..." }), renderAiMsgs());
            try {
              var o =
                  "You are Krish, an extraordinarily knowledgeable, warm, all-knowing 24/7 AI assistant and tutor for SS Class 2.0. You know everything across Physics, Chemistry, Mathematics, Biology, Computer Science, History, Geography, Literature, Bengali, English, GK, and Current Affairs. " +
                  buildAiContext() +
                  " Give clear, accurate, step-by-step explanations using bold headings and bullet points. Reply in the exact language/style the user used (English, Bengali, or Banglish). Keep answers crisp and easy to read on mobile.",
                r = _aiHist
                  .slice(-11, -1)
                  .filter(function (e) {
                    return e.t && "Thinking..." !== e.t;
                  })
                  .map(function (e) {
                    return {
                      role: "u" === e.r ? "user" : "model",
                      parts: [{ text: e.t }],
                    };
                  });
              if (
                (n &&
                  r.length &&
                  r[r.length - 1].parts.push({
                    inlineData: { mimeType: i, data: n },
                  }),
                !1 === navigator.onLine)
              )
                return (
                  (_aiHist[_aiHist.length - 1] = {
                    r: "b",
                    t: "📶 Internet nei — offline-e Krish AI kaj korbe na. Tobe tumi tomar **📥 Offline Saved** files, formulas ar cached notes porte paro!",
                  }),
                  void renderAiMsgs()
                );
              if (/^gsk_/i.test(s)) {
                if (n)
                  return (
                    (_aiHist[_aiHist.length - 1] = {
                      r: "b",
                      t: "📷 Photo solve-er jonno Gemini API key lagbe — Groq key-te text proshno khub fast solve hoy!",
                    }),
                    void renderAiMsgs()
                  );
                for (
                  var l = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"],
                    c = "",
                    d = [{ role: "system", content: o }].concat(
                      _aiHist
                        .slice(-11, -1)
                        .filter(function (e) {
                          return e.t && "Thinking..." !== e.t;
                        })
                        .map(function (e) {
                          return {
                            role: "u" === e.r ? "user" : "assistant",
                            content: e.t,
                          };
                        }),
                    ),
                    u = 0;
                  u < l.length;
                  u++
                ) {
                  var p = await fetch(
                      "https://api.groq.com/openai/v1/chat/completions",
                      {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: "Bearer " + s,
                        },
                        body: JSON.stringify({ model: l[u], messages: d }),
                      },
                    ),
                    m = await p.json();
                  if (
                    (c =
                      m &&
                      m.choices &&
                      m.choices[0] &&
                      m.choices[0].message &&
                      m.choices[0].message.content)
                  )
                    break;
                }
                if (!c)
                  try {
                    var f = await fetch(
                        "https://api.groq.com/openai/v1/models",
                        { headers: { Authorization: "Bearer " + s } },
                      ),
                      b = await f.json(),
                      v = ((b && b.data) || [])
                        .map(function (e) {
                          return e.id;
                        })
                        .filter(function (e) {
                          return !/whisper|guard|tts/i.test(e);
                        });
                    if (v[0]) {
                      var h = await fetch(
                          "https://api.groq.com/openai/v1/chat/completions",
                          {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json",
                              Authorization: "Bearer " + s,
                            },
                            body: JSON.stringify({ model: v[0], messages: d }),
                          },
                        ),
                        g = await h.json();
                      c =
                        g &&
                        g.choices &&
                        g.choices[0] &&
                        g.choices[0].message &&
                        g.choices[0].message.content;
                    }
                  } catch (e) {}
                return (
                  (_aiHist[_aiHist.length - 1] = {
                    r: "b",
                    t: c || "Groq AI busy ache, ektu por abar try koro.",
                  }),
                  void renderAiMsgs()
                );
              }
              for (
                var y = [
                    "gemini-2.5-flash",
                    "gemini-2.0-flash",
                    "gemini-1.5-flash",
                  ],
                  w = null,
                  _ = 0;
                _ < y.length;
                _++
              ) {
                var S =
                    "https://generativelanguage.googleapis.com/v1beta/models/" +
                    y[_] +
                    ":generateContent?key=" +
                    encodeURIComponent(s),
                  k = window.AbortController ? new AbortController() : null,
                  T = k
                    ? setTimeout(function () {
                        k.abort();
                      }, 2e4)
                    : null,
                  C = await fetch(S, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    signal: k ? k.signal : void 0,
                    body: JSON.stringify({
                      systemInstruction: { parts: [{ text: o }] },
                      contents: r,
                      tools: [{ googleSearch: {} }],
                    }),
                  });
                if (
                  (T && clearTimeout(T),
                  (w = await C.json()) &&
                    w.error &&
                    !n &&
                    /search|tool/i.test(w.error.message || "") &&
                    ((C = await fetch(S, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        systemInstruction: { parts: [{ text: o }] },
                        contents: r,
                      }),
                    })),
                    (w = await C.json())),
                  w && w.candidates && w.candidates[0])
                )
                  break;
                var x = (w && w.error && w.error.message) || "";
                if (
                  !/high demand|overloaded|unavailable|not found|quota|rate|429|503/i.test(
                    x,
                  ) &&
                  (!w ||
                    !w.error ||
                    (429 !== w.error.code &&
                      503 !== w.error.code &&
                      404 !== w.error.code))
                )
                  break;
                _ < y.length - 1 &&
                  (await new Promise(function (e) {
                    setTimeout(e, 1200);
                  }));
              }
              if (
                (!w || !w.candidates || !w.candidates[0]) &&
                w &&
                w.error &&
                /not found|no longer available|high demand|overloaded|quota|rate/i.test(
                  w.error.message || "",
                )
              )
                try {
                  var P = await fetch(
                      "https://generativelanguage.googleapis.com/v1beta/models?key=" +
                        encodeURIComponent(s),
                    ),
                    A = await P.json(),
                    O = {
                      "gemini-2.5-flash": 1,
                      "gemini-2.0-flash": 1,
                      "gemini-1.5-flash": 1,
                    },
                    L = ((A && A.models) || [])
                      .filter(function (e) {
                        var t = (e.name || "").replace(/^models\//, "");
                        return (
                          !O[t] &&
                          e.supportedGenerationMethods &&
                          e.supportedGenerationMethods.indexOf(
                            "generateContent",
                          ) > -1 &&
                          /gemini|gemma/i.test(t) &&
                          !/embed|imagen|veo|tts|audio|live/i.test(t)
                        );
                      })
                      .map(function (e) {
                        return e.name.replace(/^models\//, "");
                      });
                  L.sort(function (e, t) {
                    return (
                      (/lite|flash/i.test(t) ? 1 : 0) -
                      (/lite|flash/i.test(e) ? 1 : 0)
                    );
                  });
                  for (var R = 0; R < Math.min(L.length, 4); R++) {
                    var D =
                        "https://generativelanguage.googleapis.com/v1beta/models/" +
                        L[R] +
                        ":generateContent?key=" +
                        encodeURIComponent(s),
                      M = /gemma/i.test(L[R])
                        ? {
                            contents: [
                              {
                                role: "user",
                                parts: [{ text: o + "\n\nQuestion: " + t }],
                              },
                            ],
                          }
                        : {
                            systemInstruction: { parts: [{ text: o }] },
                            contents: r,
                          },
                      E = await fetch(D, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(M),
                      }),
                      I = await E.json();
                    if (I && I.candidates && I.candidates[0]) {
                      w = I;
                      break;
                    }
                  }
                } catch (e) {}
              var N =
                  w &&
                  w.candidates &&
                  w.candidates[0] &&
                  w.candidates[0].content &&
                  w.candidates[0].content.parts &&
                  w.candidates[0].content.parts[0] &&
                  w.candidates[0].content.parts[0].text,
                B = (w && w.error && w.error.message) || "";
              (!N && /high demand|overloaded|503/i.test(B)
                ? (B =
                    "⏳ Google AI server-e ekhon temporary high demand cholche. 10-15 second por abar Send koro!")
                : !N && B && (B = "AI Error: " + B),
                (_aiHist[_aiHist.length - 1] = {
                  r: "b",
                  t: N || B || "Sorry, could not solve that. Try again.",
                }));
            } catch (e) {
              _aiHist[_aiHist.length - 1] = {
                r: "b",
                t: "Network error. Please check your internet and try again.",
              };
            }
            renderAiMsgs();
          }
        }
      }
      function render() {
        if (!isT && me && me.blocked)
          return (
            $("tabs") && $("tabs").classList.add("hide"),
            ($("view").innerHTML =
              '<div class="c" style="margin-top:16px;text-align:center;border-left:4px solid var(--bad);padding:24px"><div style="font-size:2rem;margin-bottom:8px">🚫</div><h2 style="margin:0 0 8px">Account Blocked</h2><p class="mu">Your Student ID (<b>' +
              esc(me._id) +
              "</b>) has been blocked by your teacher. You cannot access classes, videos, or study materials (including Free content). Please contact your teacher.</p></div>"),
            void applyLang()
          );
        ($("tabs") && $("tabs").classList.remove("hide"),
          $("ai_fab") && $("ai_fab").classList.toggle("hide", !isAiOn()),
          !isAiOn() && _aiOpen && closeAi());
        var e = offlineBanner() + pushCard("home" === tab);
        if ("live" === tab) {
          if (isT) {
            var t = S.board.filter(function (e) {
              return e.active;
            });
            ((e +=
              '<div class="c" style="margin-bottom:10px;border-left:4px solid var(--ok)"><div class="row"><div><b>🎨 In-App Live Class (Pentab Board + Sound)</b><br><span class="mu">Teach directly inside the app with digital pen board &amp; live voice</span></div>' +
              (t.length
                ? '<span class="t-chip ok">● LIVE (' +
                  t
                    .map(function (e) {
                      return esc(e.cls || e._id);
                    })
                    .join(", ") +
                  ")</span>"
                : "") +
              '</div><div class="row" style="gap:8px;margin-top:10px"><select id="lb_cls_pick" style="margin:0;flex:1">' +
              CLASSES.map(function (e) {
                return '<option value="' + e + '">Class ' + e + "</option>";
              }).join("") +
              '</select><button onclick="openLiveBoard($(\'lb_cls_pick\').value,false)">🔴 Go Live</button><button class="s" onclick="openLiveBoard($(\'lb_cls_pick\').value,true)">🎬 Record Only</button></div></div>'),
              (e += form(
                "Schedule Live Class (Meet / Zoom)",
                [
                  ["title", "Title"],
                  ["when", "Date & time", "datetime-local"],
                  ["link", "Meeting link (Meet/Zoom)"],
                ],
                "live",
              )));
          } else
            (S.board.find(function (e) {
              return e.cls === me.cls && e.active;
            }) &&
              (e +=
                '<div class="c row" style="margin-bottom:10px;border-left:4px solid var(--ok);background:linear-gradient(135deg,rgba(47,107,79,.12),transparent)"><div><b>🔴 Live Class is ON!</b><br><span class="mu">Teacher is live with Board &amp; Sound for Class ' +
                esc(me.cls) +
                "</span></div><button onclick=\"openLiveBoard('" +
                esc(me.cls) +
                "')\">Join Live Class</button></div>"),
              (e +=
                '<div class="c row" style="margin-bottom:8px"><span><b>📅 Attendance this month</b></span><span class="t-chip ok">' +
                S.attendance.filter(function (e) {
                  return e.month === curM();
                }).length +
                " classes attended</span></div>"));
          var n = sorted(
            mine(S.live).filter(function (e) {
              return isT || !ended(e);
            }),
            "when",
            1,
          );
          e += n.length
            ? n
                .map(function (e) {
                  var t = isT
                      ? S.attendance.filter(function (t) {
                          return t.lid === e._id;
                        })
                      : [],
                    n =
                      !isT &&
                      S.attendance.some(function (t) {
                        return t.lid === e._id;
                      }),
                    i = isT
                      ? '<details style="margin-top:8px"><summary class="mu">Attended (' +
                        t.length +
                        ")</summary>" +
                        (t.length
                          ? t
                              .map(function (e) {
                                return (
                                  '<div class="mu" style="margin-top:4px">✓ ' +
                                  esc(e.name) +
                                  " (" +
                                  esc(e.sid) +
                                  ")</div>"
                                );
                              })
                              .join("")
                          : '<div class="mu">Nobody joined yet</div>') +
                        "</details>"
                      : "";
                  return (
                    '<div class="c" style="margin-top:8px"><div class="row"><div><b>' +
                    esc(e.title) +
                    "</b>" +
                    (n ? ' <span class="t-chip ok">✓ Attended</span>' : "") +
                    '<br><span class="mu">Class ' +
                    esc(e.cls) +
                    " · " +
                    esc((e.when || "").replace("T", " ")) +
                    (ended(e) ? " · Ended" : "") +
                    "</span></div><span><button onclick=\"joinLive('" +
                    e._id +
                    "')\">Join</button> " +
                    delBtn("live", e) +
                    "</span></div>" +
                    i +
                    "</div>"
                  );
                })
                .join("")
            : emptyBox(
                "📹",
                "No live classes scheduled",
                isT
                  ? "Tap Schedule Live Class above to add one."
                  : "Check back soon!",
              );
        }
        ("rec" === tab && (e += recView()),
          "mat" === tab && (e += matView()),
          "fee" === tab && (e += feeView()),
          "home" === tab &&
            (e += payOpen
              ? payAllView()
              : idCardOpen
                ? idCardView()
                : homeView()),
          "hw" === tab && (e += hwView()),
          "doubts" === tab && (e += doubtsView()),
          "notice" === tab && (e += noticeView()),
          "formula" === tab && (e += formulaView()),
          "special" === tab && (e += specialView()),
          "offline" === tab && (e += offlineView()),
          "notif" === tab && (e += notifView()),
          "stu" === tab && (e += stuView()),
          "tests" === tab && (e += testsView()),
          "status" === tab && (e += statusView()),
          window._lastVH !== e &&
            ((window._lastVH = e), ($("view").innerHTML = e), applyLang()),
          updateNotifBadge());
      }
      (!(function () {
        var e = $("ai_fab");
        if (e) {
          try {
            var t = JSON.parse(localStorage.getItem("ss_ai_pos") || "null");
            t &&
              t.x >= 0 &&
              t.y >= 0 &&
              ((e.style.left =
                Math.min(window.innerWidth - 62, Math.max(8, t.x)) + "px"),
              (e.style.top =
                Math.min(window.innerHeight - 62, Math.max(8, t.y)) + "px"),
              (e.style.right = "auto"),
              (e.style.bottom = "auto"));
          } catch (e) {}
          var n = !1,
            i = !1,
            a = 0,
            s = 0,
            o = 0,
            r = 0;
          (e.addEventListener("pointerdown", function (t) {
            ((n = !0), (i = !1));
            try {
              e.setPointerCapture(t.pointerId);
            } catch (e) {}
            var l = e.getBoundingClientRect();
            ((a = t.clientX), (s = t.clientY), (o = l.left), (r = l.top));
          }),
            e.addEventListener("pointermove", function (t) {
              if (n) {
                var l = t.clientX - a,
                  c = t.clientY - s;
                if (i || !(Math.abs(l) + Math.abs(c) < 8)) {
                  i = !0;
                  var d = Math.min(window.innerWidth - 62, Math.max(8, o + l)),
                    u = Math.min(window.innerHeight - 62, Math.max(8, r + c));
                  ((e.style.left = d + "px"),
                    (e.style.top = u + "px"),
                    (e.style.right = "auto"),
                    (e.style.bottom = "auto"));
                }
              }
            }),
            e.addEventListener("pointerup", l),
            e.addEventListener("pointercancel", l));
        }
        function l() {
          if (n)
            if (((n = !1), i))
              try {
                var t = e.getBoundingClientRect();
                localStorage.setItem(
                  "ss_ai_pos",
                  JSON.stringify({
                    x: Math.round(t.left),
                    y: Math.round(t.top),
                  }),
                );
              } catch (e) {}
            else openAi();
        }
      })(),
        (window.ssBack = function () {
          _inPop = !0;
          try {
            return $("drawer") && $("drawer").classList.contains("on")
              ? (closeDrawer(), "1")
              : $("pal_sheet") && $("pal_sheet").classList.contains("on")
                ? (closePalSheet(), "1")
                : $("fs_sheet") && $("fs_sheet").classList.contains("on")
                  ? (closeFontSheet(), "1")
                  : _aiOpen
                    ? (closeAi(), "1")
                    : _lbOpen
                      ? (closeLiveBoard(), "1")
                      : _vOpen
                        ? (closeViewer(), "1")
                        : $("dlg") && "flex" === $("dlg").style.display
                          ? ($("dlg-no").click(), "1")
                          : $("modal") &&
                              $("modal").classList.contains("on") &&
                              $("mok")
                            ? ($("mok").click(), "1")
                            : payOpen
                              ? (closePay(), "1")
                              : idCardOpen
                                ? (closeIdCard(), "1")
                                : remOpen
                                  ? (closeRem(), "1")
                                  : selStu
                                    ? (backStu(), "1")
                                    : "mat" === tab && matKind
                                      ? (setMat(null), "1")
                                      : "mat" === tab && matCls
                                        ? (setMatCls(""), "1")
                                        : rv
                                          ? (leaveReview(), "1")
                                          : qz
                                            ? (uiConfirm(
                                                "Test is in progress! Leave test and go Home? Timer will keep running.",
                                              ).then(function (e) {
                                                e && go("home", !0);
                                              }),
                                              "1")
                                            : "home" !== tab
                                              ? (go("home", !0), "1")
                                              : "0";
          } finally {
            _inPop = !1;
          }
        }),
        document.addEventListener(
          "click",
          function (e) {
            if (
              e.target &&
              e.target.closest &&
              e.target.closest("summary,.tile,.srow") &&
              navigator.vibrate
            )
              try {
                navigator.vibrate(5);
              } catch (e) {}
          },
          { passive: !0 },
        ),
        window.addEventListener("popstate", function () {
          window.ssBack();
        }));
      var _tt,
        _aq = [];
      function showSheet() {
        var e = $("modal");
        _aq.length
          ? (($("mtxt").textContent = _aq[0]), e.classList.add("on"))
          : e.classList.remove("on");
      }
      function toast(e) {
        var t = $("toast");
        ((t.textContent = e),
          t.classList.toggle(
            "err",
            /could not|failed|wrong|not found|no internet|error|blocked|not available|not set up|needed|fill all|enter /i.test(
              e,
            ),
          ),
          t.classList.add("on"),
          clearTimeout(_tt),
          (_tt = setTimeout(function () {
            t.classList.remove("on");
          }, 3e3)));
      }
      ((window.alert = function (e) {
        (e = String(null == e ? "" : e)).length <= 80 && e.indexOf("\n") < 0
          ? toast(e)
          : (_aq.push(e), 1 === _aq.length && showSheet());
      }),
        ($("mok").onclick = function () {
          (_aq.shift(), showSheet());
        }),
        $("modal").addEventListener("click", function (e) {
          e.target === this && (_aq.shift(), showSheet());
        }),
        document.addEventListener("keydown", function (e) {
          if ("Enter" === e.key) {
            var t = e.target.id;
            "sid" === t || "spw" === t
              ? sLogin()
              : ("temail" !== t && "tpw" !== t) || tLogin();
          }
        }));
      var dp = null;
      function doInstall() {
        dp && (dp.prompt(), (dp = null), $("inst").classList.add("hide"));
      }
      (window.addEventListener("beforeinstallprompt", function (e) {
        (e.preventDefault(), (dp = e), $("inst").classList.remove("hide"));
      }),
        window.addEventListener("appinstalled", function () {
          ($("inst").classList.add("hide"), markInstalled());
        }),
        (function () {
          var e = /iphone|ipad|ipod/i.test(navigator.userAgent),
            t =
              window.matchMedia("(display-mode: standalone)").matches ||
              navigator.standalone;
          e && !t && $("iosh").classList.remove("hide");
        })(),
        (function () {
          var e = document.querySelector("#splash img"),
            t = document.querySelector(".hero .logo");
          e && t && (e.src = t.src);
        })(),
        "serviceWorker" in navigator &&
          window.addEventListener("load", function () {
            ((function () {
              var _r = 0,
                rl = function () {
                  _r || ((_r = 1), location.reload());
                };
              (navigator.serviceWorker.addEventListener("controllerchange", rl),
                navigator.serviceWorker.addEventListener(
                  "message",
                  function (e) {
                    e.data && "SS_UPDATE" === e.data.type && rl();
                  },
                ));
            })(),
              navigator.serviceWorker.register("sw.js").catch(function () {}));
          }));
