        let mode = '';
        let tasks = { std: [], tiers: [] };
        let exams = [];

        function hm(s) {
            if (s <= 0) return "00:00";
            let h = Math.floor(s/3600);
            let m = Math.floor((s%3600)/60);
            return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}`;
        }

        /* ---------- utilitaires DS ---------- */
        const pad2 = n => String(n).padStart(2, '0');
        function esc(str) {
            return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        }
        function tiersMinutes(stdMin) { return Math.round(stdMin * 4 / 3); }
        function fmtClock(totalMin) {
            totalMin = ((totalMin % 1440) + 1440) % 1440;
            return pad2(Math.floor(totalMin / 60)) + ':' + pad2(totalMin % 60);
        }
        function fmtDuration(min) {
            const h = Math.floor(min / 60), m = min % 60;
            if (h > 0 && m > 0) return `${h} h ${pad2(m)}`;
            if (h > 0) return `${h} h`;
            return `${m} min`;
        }
        function fmtRemaining(ms) {
            const totalMin = Math.max(0, Math.ceil(ms / 60000));
            return fmtDuration(totalMin);
        }

        function initSetup(selectedMode) {
            mode = selectedMode;
            document.getElementById('main-menu').style.display = 'none';
            document.getElementById('setup-view').style.display = 'block';
            const header = document.getElementById('common-fields');
            header.innerHTML = "";
            document.getElementById('ds-config').style.display = 'none';

            if (mode === 'ds') {
                document.getElementById('setup-title').innerText = "DS et Compositions";
                header.innerHTML = `<div class="input-group"><label>Titre affiché</label><input type="text" id="name-global" value="DS et Compositions"></div>`;
                document.getElementById('ds-config').style.display = 'block';
                document.getElementById('task-config-area').style.display = 'none';
                document.getElementById('btn-launch').style.display = 'block';
                exams = [{ name: "", h: 1, m: 0 }];
                renderExamRows();
                return;
            }

            if (mode === 'double') {
                header.innerHTML = `
                    <div class="input-group"><label>Épreuve GAUCHE</label><input type="text" id="name1" value="MATHEMATIQUES"></div>
                    <div class="input-group"><label>Durée Std (min)</label><input type="number" id="dur1" value="60"></div>
                    <div class="input-group"><label>Épreuve DROITE</label><input type="text" id="name2" value="HISTOIRE"></div>
                    <div class="input-group"><label>Durée Std (min)</label><input type="number" id="dur2" value="45"></div>
                `;
            } else if (mode === 'simple') {
                header.innerHTML = `
                    <div class="input-group"><label>Nom de l'épreuve</label><input type="text" id="name-global" value="CHRONO"></div>
                    <div class="input-group"><label>Durée (min)</label><input type="number" id="dur-global" value="30"></div>
                `;
            } else {
                header.innerHTML = `
                    <div class="input-group"><label>Nom de l'épreuve</label><input type="text" id="name-global" value="EXAMEN"></div>
                    <div class="input-group"><label>Durée Standard (min)</label><input type="number" id="dur-global" value="60" oninput="validateFixe()"></div>
                    <div class="input-group"><label>Sujet</label><select id="cfg-rend"><option>OUI</option><option>NON</option></select></div>
                    <div class="input-group"><label>Dict.</label><select id="cfg-dict"><option>NON</option><option>OUI</option></select></div>
                    <div class="input-group"><label>Calc.</label><select id="cfg-calc"><option>NON</option><option>OUI</option></select></div>
                `;
            }

            if (mode === 'fixe') {
                document.getElementById('task-config-area').style.display = 'grid';
                tasks = { std: [{name: "Lecture", dur: 10}], tiers: [{name: "Lecture", dur: 10}] };
                validateFixe();
            } else {
                document.getElementById('task-config-area').style.display = 'none';
                document.getElementById('btn-launch').style.display = 'block';
            }
        }

        /* ---------- configuration DS ---------- */
        function renderExamRows() {
            const cont = document.getElementById('ds-rows');
            cont.innerHTML = "";
            exams.forEach((e, i) => {
                const row = document.createElement('div');
                row.className = 'ds-row';
                row.innerHTML = `
                    <input type="text" placeholder="Nom de l'épreuve" value="${esc(e.name)}" oninput="exams[${i}].name=this.value">
                    <input type="number" min="0" max="12" value="${e.h}" oninput="exams[${i}].h=parseInt(this.value)||0; updatePreview(${i})">
                    <input type="number" min="0" max="59" value="${e.m}" oninput="exams[${i}].m=parseInt(this.value)||0; updatePreview(${i})">
                    <div class="ds-preview" id="ds-prev-${i}"></div>
                    <button class="btn btn-del" onclick="removeExam(${i})" title="Supprimer">-</button>`;
                cont.appendChild(row);
                updatePreview(i);
            });
        }
        function updatePreview(i) {
            const e = exams[i];
            const el = document.getElementById('ds-prev-' + i);
            if (!el) return;
            const dur = (e.h || 0) * 60 + (e.m || 0);
            if (dur <= 0) { el.innerHTML = "<span style='color:var(--danger)'>Durée invalide</span>"; return; }
            el.innerHTML = `Standard : <b class="s">${fmtDuration(dur)}</b><br>Tiers-temps : <b class="t">${fmtDuration(tiersMinutes(dur))}</b>`;
        }
        function addExam() {
            exams.push({ name: "", h: 1, m: 0 });
            renderExamRows();
        }
        function removeExam(i) {
            exams.splice(i, 1);
            renderExamRows();
        }

        function addTask(type) { tasks[type].push({name: "", dur: 0}); validateFixe(); }
        function removeTask(type, i) { tasks[type].splice(i, 1); validateFixe(); }
        
        function validateFixe() {
            if (mode !== 'fixe') return;
            const target = parseInt(document.getElementById('dur-global').value) || 0;
            ['std', 'tiers'].forEach(type => {
                const container = document.getElementById(`list-${type}-inputs`);
                const status = document.getElementById(`status-${type}`);
                container.innerHTML = "";
                let sum = 0;
                tasks[type].forEach((t, i) => {
                    sum += t.dur;
                    container.innerHTML += `<div class="task-row"><input type="text" value="${t.name}" oninput="tasks.${type}[${i}].name=this.value"><input type="number" value="${t.dur}" oninput="tasks.${type}[${i}].dur=parseInt(this.value)||0; validateFixe()"><button class="btn btn-del" onclick="removeTask('${type}', ${i})">-</button></div>`;
                });
                const diff = target - sum;
                status.className = "timer-status " + (diff === 0 ? "ok" : "error");
                status.innerText = diff === 0 ? "Temps exact" : `Manque ${diff} min`;
            });
            const allOk = (target - tasks.std.reduce((a,b)=>a+b.dur, 0) === 0) && (target - tasks.tiers.reduce((a,b)=>a+b.dur, 0) === 0);
            document.getElementById('btn-launch').style.display = allOk ? 'block' : 'none';
        }

        function launch() {
            if (mode === 'ds') { launchDS(); return; }

            document.getElementById('setup-view').style.display = 'none';
            document.getElementById('projection-view').style.display = 'flex';
            const clockZone = document.getElementById('proj-clock-container');
            const contentZone = document.getElementById('proj-content');
            
            if (mode === 'simple') {
                const dur = parseInt(document.getElementById('dur-global').value);
                document.getElementById('view-title-main').innerText = document.getElementById('name-global').value;
                clockZone.style.flex = "1";
                clockZone.innerHTML = `<div id="master-clock">00:00</div>`;
                contentZone.style.display = "none";
                startSimpleTimer(dur * 60);
            }
            else if (mode === 'flexible') {
                const durStd = parseInt(document.getElementById('dur-global').value);
                const durTiers = Math.round(durStd * 1.3333);
                document.getElementById('view-title-main').innerText = document.getElementById('name-global').value;
                clockZone.style.display = 'none';
                contentZone.innerHTML = `
                    <div class="proj-col col-std">
                        <div class="double-timer-container">
                            <div class="timer-box"><div class="timer-label">Standard</div><div id="clock-std" class="timer-val" style="color:var(--std-color)"></div></div>
                            <div class="timer-box"><div class="timer-label">Tiers-Temps</div><div id="clock-tiers" class="timer-val" style="color:var(--tiers-color)"></div></div>
                        </div>
                    </div>
                `;
                startTimersFlexible(durStd * 60, durTiers * 60);
            } 
            else if (mode === 'fixe') {
                const durTotal = parseInt(document.getElementById('dur-global').value);
                document.getElementById('view-title-main').innerText = document.getElementById('name-global').value;
                clockZone.innerHTML = `<div id="master-clock">00:00</div>`;
                contentZone.innerHTML = `<div class="proj-col col-std"><div id="v-list-std"></div></div><div class="proj-col col-tiers"><div id="v-list-tiers"></div></div>`;
                ['std', 'tiers'].forEach(t => {
                    const cont = document.getElementById('v-list-' + t);
                    tasks[t].forEach((tk, i) => {
                        cont.innerHTML += `<div class="proj-task" id="card-${t}-${i}"><div class="level-bar" id="bar-${t}-${i}"></div><div class="task-content"><span>${tk.name}</span><span>(${tk.dur} min)</span></div></div>`;
                    });
                });
                startTimerFixe(durTotal * 60);
            } 
            else if (mode === 'double') {
                document.getElementById('view-title-main').innerText = "Multi-Épreuves";
                clockZone.style.display = 'none';
                const d1 = parseInt(document.getElementById('dur1').value);
                const d2 = parseInt(document.getElementById('dur2').value);
                contentZone.innerHTML = `
                    <div class="proj-col col-std" style="background:var(--exam1-bg)">
                        <h2 style="text-align:center; font-size:2rem; margin-top:0">${document.getElementById('name1').value}</h2>
                        <div class="double-timer-container">
                            <div class="timer-box"><div class="timer-label">Standard</div><div id="c1-std" class="timer-val" style="color:var(--std-color)"></div></div>
                            <div class="timer-box"><div class="timer-label">Tiers-Temps</div><div id="c1-tiers" class="timer-val" style="color:var(--tiers-color)"></div></div>
                        </div>
                    </div>
                    <div class="proj-col col-tiers" style="background:var(--exam2-bg)">
                        <h2 style="text-align:center; font-size:2rem; margin-top:0">${document.getElementById('name2').value}</h2>
                        <div class="double-timer-container">
                            <div class="timer-box"><div class="timer-label">Standard</div><div id="c2-std" class="timer-val" style="color:var(--std-color)"></div></div>
                            <div class="timer-box"><div class="timer-label">Tiers-Temps</div><div id="c2-tiers" class="timer-val" style="color:var(--tiers-color)"></div></div>
                        </div>
                    </div>
                `;
                startDoubleTimer(d1, d2);
            }

            if (mode !== 'double' && mode !== 'simple') {
                document.getElementById('view-badges').innerHTML = `
                    <span>SUJET: ${document.getElementById('cfg-rend').value}</span>
                    <span>DICT: ${document.getElementById('cfg-dict').value}</span>
                    <span style="color:var(--danger)">CALC: ${document.getElementById('cfg-calc').value}</span>
                `;
            }
        }

        /* ---------- PROJECTION DS & COMPOSITIONS ---------- */
        function launchDS() {
            const list = exams.map((e, idx) => ({
                name: (e.name || '').trim() || `Épreuve ${idx + 1}`,
                dur: (e.h || 0) * 60 + (e.m || 0)
            })).filter(e => e.dur > 0);

            if (list.length === 0) {
                alert("Ajoutez au moins une épreuve avec une durée valide.");
                return;
            }

            // Le début = moment du lancement (arrondi à la minute pour que les heures affichées soient cohérentes)
            const launchTime = new Date();
            const startMs = Math.floor(launchTime.getTime() / 60000) * 60000;
            const startMin = launchTime.getHours() * 60 + launchTime.getMinutes();
            const maxTiers = Math.max(...list.map(e => tiersMinutes(e.dur)));

            document.getElementById('setup-view').style.display = 'none';
            document.getElementById('projection-view').style.display = 'flex';
            document.getElementById('view-title-main').innerText = document.getElementById('name-global').value || 'DS et Compositions';
            document.getElementById('view-badges').innerHTML = "";

            document.body.classList.add('ds-mode');
            const clockZone = document.getElementById('proj-clock-container');
            clockZone.className = 'ds-clock-zone';
            clockZone.style.flex = '0 0 auto';
            clockZone.innerHTML = `<div class="ds-clock-label">Il est</div><div id="ds-clock">--:--</div>`;

            const contentZone = document.getElementById('proj-content');
            contentZone.innerHTML = `<div id="ds-list"></div>`;
            const dsList = document.getElementById('ds-list');

            const model = list.map((e, i) => {
                const tiers = tiersMinutes(e.dur);
                const barPct = (tiers / maxTiers) * 100;   // échelle commune
                const stdPct = (e.dur / tiers) * 100;      // part "standard" dans la barre
                const card = document.createElement('div');
                card.className = 'ds-card';
                card.innerHTML = `
                    <div class="ds-left">
                        <div class="ds-name">${esc(e.name)}</div>
                        <div class="ds-status" id="ds-st-${i}"></div>
                    </div>
                    <div class="ds-right">
                        <div class="ds-times">
                            <div class="ds-t"><span>Début</span><b>${fmtClock(startMin)}</b></div>
                            <div class="ds-t s" id="ds-ts-${i}"><span>Fin standard</span><b>${fmtClock(startMin + e.dur)}</b></div>
                            <div class="ds-t t" id="ds-tt-${i}"><span>Fin tiers-temps</span><b>${fmtClock(startMin + tiers)}</b></div>
                        </div>
                        <div class="ds-rail">
                            <div class="ds-track" style="width:${barPct}%">
                                <div class="seg bg-std" style="width:${stdPct}%"></div>
                                <div class="seg bg-ext" style="left:${stdPct}%; width:${100 - stdPct}%"></div>
                                <div class="fill fill-std" id="ds-fs-${i}"></div>
                                <div class="fill fill-ext" id="ds-fe-${i}" style="left:${stdPct}%"></div>
                                <div class="mark" style="left:${stdPct}%"></div>
                                <div class="ds-pill std" id="ds-ps-${i}" style="left:${stdPct}%"></div>
                                <div class="ds-pill tiers" id="ds-pt-${i}"></div>
                            </div>
                        </div>
                    </div>`;
                dsList.appendChild(card);
                return {
                    card, startMs,
                    stdMs: e.dur * 60000,
                    tiersMs: tiers * 60000,
                    st: document.getElementById('ds-st-' + i),
                    fs: document.getElementById('ds-fs-' + i),
                    fe: document.getElementById('ds-fe-' + i),
                    ts: document.getElementById('ds-ts-' + i),
                    tt: document.getElementById('ds-tt-' + i),
                    ps: document.getElementById('ds-ps-' + i),
                    pt: document.getElementById('ds-pt-' + i)
                };
            });

            const legend = document.createElement('div');
            legend.className = 'ds-legend';
            legend.innerHTML = `<span><i style="background:var(--std-color)"></i>Standard écoulé</span><span><i style="background:var(--tiers-color)"></i>Extension tiers-temps écoulée</span><span><i style="background:var(--std-light)"></i>Reste standard</span><span><i style="background:var(--tiers-light)"></i>Reste tiers-temps</span><span>Les barres sont à la même échelle de temps</span>`;
            dsList.appendChild(legend);

            const n = list.length;
            const layout = () => layoutDS(n);
            layout();
            requestAnimationFrame(layout);
            window.addEventListener('resize', layout);
            startDS(model);
        }

        // Dimensionne les cartes pour que tout tienne dans la page, sans défilement
        function layoutDS(n) {
            const list = document.getElementById('ds-list');
            if (!list) return;
            const cs = getComputedStyle(list);
            const padV = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
            const gap = 10, legendH = 24;
            const avail = list.clientHeight - padV - legendH - gap * n; // n cartes + légende => n espaces
            const cardH = Math.max(60, Math.min(230, avail / n));
            list.style.setProperty('--u', (cardH / 100) + 'px');
        }

        function startDS(model) {
            const clockEl = document.getElementById('ds-clock');
            function tick() {
                const now = new Date();
                clockEl.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
                const t = now.getTime();

                model.forEach(m => {
                    const e = t - m.startMs; // temps écoulé (ms)
                    const stdEl = Math.max(0, Math.min(e, m.stdMs));
                    const extEl = Math.max(0, Math.min(e - m.stdMs, m.tiersMs - m.stdMs));
                    m.fs.style.width = (stdEl / m.tiersMs * 100) + '%';
                    m.fe.style.width = (extEl / m.tiersMs * 100) + '%';

                    const stdOver = e >= m.stdMs, tiersOver = e >= m.tiersMs;
                    m.ts.classList.toggle('over', stdOver);
                    m.tt.classList.toggle('over', tiersOver);
                    m.ps.classList.toggle('on', stdOver);
                    m.pt.classList.toggle('on', tiersOver);
                    m.card.classList.remove('running', 'ext', 'done');
                    m.st.className = 'ds-status';
                    if (e < m.stdMs) {
                        m.card.classList.add('running');
                        m.st.classList.add('live');
                        m.st.innerText = `En cours · reste ${fmtRemaining(m.stdMs - e)} (tiers-temps : ${fmtRemaining(m.tiersMs - e)})`;
                    } else if (e < m.tiersMs) {
                        m.card.classList.add('ext');
                        m.st.classList.add('liveext');
                        m.st.classList.add('over');
                        m.st.innerText = `Temps standard ÉCOULÉ · tiers-temps : reste ${fmtRemaining(m.tiersMs - e)}`;
                    } else {
                        m.card.classList.add('done');
                        m.st.classList.add('over');
                        m.st.innerText = 'TEMPS ÉCOULÉ';
                    }
                });
            }
            tick();
            setInterval(tick, 1000);
        }

        function startSimpleTimer(s) {
            setInterval(() => { s--; document.getElementById('master-clock').innerText = hm(s); }, 1000);
        }

        function startTimersFlexible(s1, s2) {
            setInterval(() => { s1--; s2--; document.getElementById('clock-std').innerText = hm(s1); document.getElementById('clock-tiers').innerText = hm(s2); }, 1000);
        }

        function startTimerFixe(totalSec) {
            let elapsed = 0;
            setInterval(() => {
                elapsed++;
                const rem = totalSec - elapsed;
                document.getElementById('master-clock').innerText = hm(rem);
                ['std', 'tiers'].forEach(type => {
                    let cumul = 0;
                    tasks[type].forEach((t, i) => {
                        const bar = document.getElementById(`bar-${type}-${i}`);
                        const card = document.getElementById(`card-${type}-${i}`);
                        const tSec = t.dur * 60;
                        if (elapsed > cumul + tSec) { bar.style.width = "100%"; card.style.opacity = "0.3"; }
                        else if (elapsed > cumul) { bar.style.width = ((elapsed - cumul) / tSec * 100) + "%"; card.style.borderColor = "#000"; card.style.opacity = "1"; }
                        else { bar.style.width = "0%"; card.style.opacity = "1"; }
                        cumul += tSec;
                    });
                });
            }, 1000);
        }

        function startDoubleTimer(d1, d2) {
            let s1 = d1 * 60, t1 = Math.round(d1 * 1.3333) * 60;
            let s2 = d2 * 60, t2 = Math.round(d2 * 1.3333) * 60;
            setInterval(() => {
                s1--; t1--; s2--; t2--;
                document.getElementById('c1-std').innerText = hm(s1); document.getElementById('c1-tiers').innerText = hm(t1);
                document.getElementById('c2-std').innerText = hm(s2); document.getElementById('c2-tiers').innerText = hm(t2);
            }, 1000);
        }
