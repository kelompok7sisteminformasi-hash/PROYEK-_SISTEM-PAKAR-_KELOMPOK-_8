/* =====================================================
   Sistem Pakar Diagnosa Hama Anggrek - fungsi bersama
   ===================================================== */

/* ---------- Data awal ---------- */
const DEFAULT_GEJALA = [
  {kode:"G01", nama:"Terdapat gumpalan putih seperti kapas pada daun, batang, atau pangkal bunga"},
  {kode:"G02", nama:"Daun menguning"},
  {kode:"G03", nama:"Terdapat sisik bulat keras berwarna cokelat atau putih pada daun"},
  {kode:"G04", nama:"Muncul bercak keperakan pada permukaan daun"},
  {kode:"G05", nama:"Bunga cacat, berbintik, atau tidak mekar sempurna"},
  {kode:"G06", nama:"Bintik kuning halus dan jaring tipis di bagian bawah daun"},
  {kode:"G07", nama:"Daun berlubang tidak beraturan"},
  {kode:"G08", nama:"Terdapat bintik atau kotoran hitam kecil pada daun"},

];

const DEFAULT_HAMA = [
  {kode:"H01", nama:"Kutu Putih (Pseudococcus sp.)",
   deskripsi:"Serangga kecil berlapis lilin putih seperti kapas. Mengisap cairan tanaman dan biasanya bersembunyi di ketiak daun dan pangkal bunga.",
   penanganan:"Bersihkan dengan kapas yang dibasahi alkohol 70%. Semprot insektisida nabati (larutan sabun atau minyak neem) secara berkala. Pisahkan tanaman yang terserang."},
  {kode:"H02", nama:"Kutu Perisai (Diaspis boisduvalii)",
   deskripsi:"Serangga dengan pelindung keras berbentuk sisik. Menempel kuat di daun dan batang lalu mengisap cairan tanaman.",
   penanganan:"Kerok sisik dengan sikat lembut atau kapas beralkohol. Lanjutkan dengan semprotan minyak hortikultura atau insektisida sistemik sesuai dosis anjuran."},
  {kode:"H03", nama:"Thrips",
   deskripsi:"Serangga sangat kecil yang melukai jaringan bunga dan daun muda sehingga muncul bercak keperakan dan bunga cacat.",
   penanganan:"Buang bagian bunga yang rusak. Pasang perangkap lekat berwarna biru atau kuning, lalu semprot insektisida yang sesuai secara bergantian agar tidak kebal."},
  {kode:"H04", nama:"Tungau Merah (Tetranychus sp.)",
   deskripsi:"Tungau mikroskopis yang hidup di bawah daun, membuat jaring halus, dan menyebabkan bintik kuning pada daun.",
   penanganan:"Tingkatkan kelembapan dan semprot air pada bagian bawah daun. Gunakan akarisida atau sabun insektisida bila serangan berat."},
  {kode:"H05", nama:"Siput dan Bekicot",
   deskripsi:"Hewan pemakan tunas, akar muda, dan bunga. Aktif pada malam hari dan meninggalkan jejak lendir.",
   penanganan:"Ambil dan buang secara manual pada malam hari. Taburkan umpan moluskisida di sekitar pot dan jaga kebersihan area tanam."},
  {kode:"H06", nama:"Ulat Daun",
   deskripsi:"Larva yang memakan daun dan kuncup sehingga daun berlubang dan meninggalkan kotoran hitam.",
   penanganan:"Ambil ulat secara manual. Semprot insektisida biologis (Bacillus thuringiensis) atau insektisida kontak bila populasi tinggi."},
  {kode:"H07", nama:"Kutu Daun (Aphid)",
   deskripsi:"Serangga lunak bergerombol pada pucuk dan kuncup. Mengeluarkan embun madu yang membuat daun lengket dan memicu jamur jelaga.",
   penanganan:"Semprot air bertekanan ringan untuk merontokkan kutu. Gunakan sabun insektisida atau insektisida sistemik bila perlu."}
];

const DEFAULT_RULES_RAW = [
  ["H01","G01",0.9],["H01","G02",0.5],["H01","G10",0.6],["H01","G11",0.7],
  ["H02","G03",0.9],["H02","G02",0.6],["H02","G10",0.5],
  ["H03","G04",0.8],["H03","G05",0.8],["H03","G13",0.6],["H03","G14",0.6],["H03","G12",0.4],
  ["H04","G06",0.9],["H04","G02",0.5],["H04","G04",0.5],["H04","G12",0.4],
  ["H05","G07",0.7],["H05","G08",0.9],["H05","G09",0.8],["H05","G14",0.5],
  ["H06","G07",0.8],["H06","G13",0.8],["H06","G09",0.4],
  ["H07","G11",0.8],["H07","G12",0.7],["H07","G02",0.4],["H07","G10",0.5]
];
const DEFAULT_RULES = DEFAULT_RULES_RAW.map((r,i)=>({id:"R"+(i+1),hama:r[0],gejala:r[1],cf:r[2]}));

/* ---------- Penyimpanan (localStorage + cadangan memori) ---------- */
const KEY = {gejala:"sp_gejala", hama:"sp_hama", rules:"sp_rules"};
const mem = {};
const DB = {
  get(k, def){
    if(mem[k]) return mem[k];
    try{ const v = localStorage.getItem(k); if(v){ mem[k] = JSON.parse(v); return mem[k]; } }catch(e){}
    mem[k] = JSON.parse(JSON.stringify(def));
    return mem[k];
  },
  set(k, v){ mem[k] = v; try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};
const Data = {
  gejala:()=>DB.get(KEY.gejala, DEFAULT_GEJALA),
  hama:()=>DB.get(KEY.hama, DEFAULT_HAMA),
  rules:()=>DB.get(KEY.rules, DEFAULT_RULES),
  setGejala:v=>DB.set(KEY.gejala, v),
  setHama:v=>DB.set(KEY.hama, v),
  setRules:v=>DB.set(KEY.rules, v)
};
function resetData(){
  Object.values(KEY).forEach(k=>{ delete mem[k]; try{ localStorage.removeItem(k); }catch(e){} });
}

/* ---------- Bantuan umum ---------- */
function fmt(n, d){ return Number(n).toFixed(d).replace(".", ","); }
function esc(s){
  return String(s==null?"":s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function isAdmin(){ try{ return sessionStorage.getItem("adminLogin")==="true"; }catch(e){ return false; } }
function logout(){ try{ sessionStorage.removeItem("adminLogin"); }catch(e){} window.location.href = "index.html"; }
function namaDari(list, kode){ const x = list.find(i=>i.kode===kode); return x ? x.nama : kode; }
function nextCode(prefix, list){
  const max = list.reduce((m,i)=>Math.max(m, parseInt(String(i.kode).replace(/\D/g,""),10)||0), 0);
  return prefix + String(max+1).padStart(2,"0");
}
function notify(msg, type){
  type = type || "success";
  let box = document.getElementById("notifBox");
  if(!box){
    box = document.createElement("div");
    box.id = "notifBox";
    box.className = "position-fixed top-0 end-0 p-3";
    box.style.zIndex = 2000; box.style.marginTop = "70px";
    document.body.appendChild(box);
  }
  const el = document.createElement("div");
  el.className = "alert alert-"+type+" shadow py-2 small mb-2";
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(()=>el.remove(), 2600);
}

/* ---------- Navbar & footer ---------- */
function renderLayout(active){
  const links = [
    ["index.html","Beranda"],["gejala.html","Data Gejala"],["hama.html","Data Hama"],
    ["basis_pengetahuan.html","Basis Pengetahuan"],["analisis.html","Analisis Diagnosa"]
  ];
  const admin = isAdmin();
  const nav = document.getElementById("navbar");
  if(nav){
    nav.innerHTML =
    '<nav class="navbar navbar-expand-lg navbar-dark navbar-custom fixed-top shadow"><div class="container">'+
      '<a class="navbar-brand fw-bold text-success" href="index.html"><i class="bi bi-flower1 me-2"></i>SISTEM PAKAR ANGGREK</a>'+
      '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav"><span class="navbar-toggler-icon"></span></button>'+
      '<div class="collapse navbar-collapse" id="navbarNav"><ul class="navbar-nav ms-auto align-items-lg-center">'+
      links.map(l=>'<li class="nav-item"><a class="nav-link'+(l[0]===active?' active':'')+'" href="'+l[0]+'">'+l[1]+'</a></li>').join("")+
      '<li class="nav-item ms-lg-3 mt-2 mt-lg-0">'+
        (admin
          ? '<a class="btn btn-outline-success btn-sm px-3 py-2 fw-bold" href="#" id="btnLogout"><i class="bi bi-box-arrow-right me-1"></i>Logout</a>'
          : '<a class="btn btn-success text-white btn-sm px-3 py-2 fw-bold'+(active==="login.html"?' active':'')+'" href="login.html">Login Admin</a>')+
      '</li></ul></div></div></nav>';
    const b = document.getElementById("btnLogout");
    if(b) b.addEventListener("click", e=>{ e.preventDefault(); logout(); });
  }
  const ft = document.getElementById("footer");
  if(ft){
    ft.innerHTML = '<footer class="bg-dark text-white py-3 text-center mt-auto border-top border-success small"><div class="container">'+
      '<p class="mb-0 text-secondary">&copy; 2026 Sistem Pakar Diagnosa Hama Anggrek | Certainty Factor</p></div></footer>';
  }
}

/* ---------- CRUD generik (Data Gejala & Data Hama) ---------- */
const MODAL_HTML =
'<div class="modal fade" id="modalForm" tabindex="-1"><div class="modal-dialog modal-dialog-centered">'+
'<form class="modal-content" id="crudForm">'+
'<div class="modal-header border-success"><h5 class="modal-title text-success fw-bold" id="modalTitle"></h5>'+
'<button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>'+
'<div class="modal-body" id="modalFields"></div>'+
'<div class="modal-footer border-success"><button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Batal</button>'+
'<button type="submit" class="btn btn-success fw-bold">Simpan</button></div></form></div></div>';

function initCrud(cfg){
  const admin = isAdmin();
  const tbody = document.getElementById("tbody");
  const thead = document.getElementById("thead");
  const btnTambah = document.getElementById("btnTambah");
  const info = document.getElementById("infoAdmin");
  const cari = document.getElementById("cari");
  document.body.insertAdjacentHTML("beforeend", MODAL_HTML);
  const modal = new bootstrap.Modal(document.getElementById("modalForm"));
  const form = document.getElementById("crudForm");
  const fieldsBox = document.getElementById("modalFields");
  let editing = null;

  thead.innerHTML = '<tr><th style="width:80px">Kode</th>'+
    cfg.fields.map(f=>'<th>'+f.label+'</th>').join("")+
    (admin?'<th class="text-end" style="width:110px">Aksi</th>':'')+'</tr>';

  if(admin){ btnTambah.classList.remove("d-none"); }
  else {
    info.innerHTML = '<div class="alert alert-secondary py-2 small"><i class="bi bi-lock-fill me-2"></i>'+
      'Anda hanya bisa melihat data. <a href="login.html" class="alert-link">Login admin</a> untuk menambah, mengubah, atau menghapus.</div>';
  }

  function render(){
    const q = (cari.value||"").toLowerCase();
    const rows = cfg.load().filter(d=>JSON.stringify(d).toLowerCase().includes(q));
    if(!rows.length){
      tbody.innerHTML = '<tr><td colspan="'+(cfg.fields.length+2)+'" class="text-center text-secondary py-4">Data tidak ditemukan.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map(d=>
      '<tr><td class="text-success fw-bold">'+esc(d.kode)+'</td>'+
      cfg.fields.map(f=>'<td>'+esc(d[f.name])+'</td>').join("")+
      (admin?'<td class="text-end text-nowrap">'+
        '<button class="btn btn-sm btn-outline-success me-1" data-edit="'+esc(d.kode)+'" title="Ubah"><i class="bi bi-pencil-fill"></i></button>'+
        '<button class="btn btn-sm btn-outline-danger" data-del="'+esc(d.kode)+'" title="Hapus"><i class="bi bi-trash-fill"></i></button></td>':'')+
      '</tr>').join("");
  }

  function bukaForm(kode){
    editing = kode;
    const list = cfg.load();
    const item = kode ? list.find(d=>d.kode===kode) : null;
    document.getElementById("modalTitle").textContent = (kode?"Ubah ":"Tambah ")+cfg.noun;
    fieldsBox.innerHTML =
      '<div class="mb-3"><label class="form-label small fw-bold">Kode</label>'+
      '<input class="form-control" value="'+esc(kode||nextCode(cfg.prefix,list))+'" disabled></div>'+
      cfg.fields.map(f=>
        '<div class="mb-3"><label class="form-label small fw-bold" for="f_'+f.name+'">'+f.label+'</label>'+
        (f.type==="textarea"
          ? '<textarea class="form-control" rows="3" id="f_'+f.name+'" required>'+esc(item?item[f.name]:"")+'</textarea>'
          : '<input class="form-control" id="f_'+f.name+'" value="'+esc(item?item[f.name]:"")+'" required>')+
        '</div>').join("");
    modal.show();
  }

  if(btnTambah) btnTambah.addEventListener("click", ()=>bukaForm(null));
  cari.addEventListener("input", render);

  tbody.addEventListener("click", e=>{
    const be = e.target.closest("[data-edit]");
    const bd = e.target.closest("[data-del]");
    if(be) bukaForm(be.dataset.edit);
    if(bd){
      const kode = bd.dataset.del;
      if(confirm("Hapus "+kode+"? Aturan di Basis Pengetahuan yang memakai data ini juga akan dihapus.")){
        cfg.save(cfg.load().filter(d=>d.kode!==kode));
        cfg.onDelete(kode);
        render(); notify(cfg.noun+" "+kode+" dihapus.","warning");
      }
    }
  });

  form.addEventListener("submit", e=>{
    e.preventDefault();
    const list = cfg.load();
    const vals = {};
    for(const f of cfg.fields){
      vals[f.name] = document.getElementById("f_"+f.name).value.trim();
      if(!vals[f.name]){ notify("Semua kolom wajib diisi.","danger"); return; }
    }
    if(editing){
      const i = list.findIndex(d=>d.kode===editing);
      list[i] = Object.assign({kode:editing}, vals);
    } else {
      list.push(Object.assign({kode:nextCode(cfg.prefix,list)}, vals));
    }
    cfg.save(list);
    modal.hide(); render();
    notify("Data berhasil disimpan.");
  });

  render();
}

/* ---------- Perhitungan Certainty Factor ---------- */
const LEVEL_KEYAKINAN = [
  [0,"Tidak"],[0.2,"Tidak tahu"],[0.4,"Sedikit yakin"],
  [0.6,"Cukup yakin"],[0.8,"Yakin"],[1,"Sangat yakin"]
];
/* selected: { G01: 0.8, G02: 0.4, ... } */
function hitungCF(selected){
  const rules = Data.rules();
  return Data.hama().map(h=>{
    let cfc = 0; const steps = [];
    rules.filter(r=>r.hama===h.kode && selected[r.gejala]>0).forEach(r=>{
      const cfh = selected[r.gejala]*r.cf;                // CF[H,E] = CF user x CF pakar
      cfc = steps.length ? cfc + cfh*(1-cfc) : cfh;        // CF combine
      steps.push({gejala:r.gejala, user:selected[r.gejala], pakar:r.cf, cfh:cfh, hasil:cfc});
    });
    return {hama:h, cf:cfc, steps:steps};
  }).filter(x=>x.steps.length).sort((a,b)=>b.cf-a.cf);
}
function labelCF(cf){
  if(cf>=0.8) return "Sangat mungkin";
  if(cf>=0.6) return "Mungkin";
  if(cf>=0.4) return "Cukup mungkin";
  return "Kurang mungkin";
}