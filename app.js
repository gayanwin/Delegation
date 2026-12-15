document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  populateSidebar();
  
  if (DELEGATION_DATA.pages.length > 0) {
    loadPage(DELEGATION_DATA.pages[0].title);
  }
});

let currentLoadedPageTitle = null;

function colorizeRoles(text) {
  const roles = [
    { match: /\bCA\/Acct\.?/gi, title: 'Chief Accountant / Accountant' },
    { match: /Addl\.\s*GM(?:(?:\s|\/)*\([^)]+\))*/gi, title: 'Additional General Manager' },
    { match: /\bDGM(?:(?:\s|\/)*\([^)]+\))*/g, title: 'Deputy General Manager' },
    { match: /\bAGM(?:(?:\s|\/)*\([^)]+\))*/g, title: 'Assistant General Manager' },
    { match: /\bGM\b/g, title: 'General Manager' },
    { match: /\bManager(?:(?:\s|\/)*\([^)]+\))*(?:\/Supp)?/gi, title: 'Manager' },
    { match: /\bAE\/DE\b/gi, title: 'Assistant / Deputy Engineer' },
    { match: /\bOIC\b/gi, title: 'Officer In Charge' },
    { match: /\bDPC\s*(?:&\s*above\s*PC|-Minor)?/g, title: 'Department Procurement Committee' },
    { match: /\bCE(?:(?:\s|\/)*\([^)]+\))*/g, title: 'Chief Engineer' }
  ];

  let result = text.replace(/\n/g, '<br>');
  let placeholders = {};
  let counter = 0;

  roles.forEach(r => {
    result = result.replace(r.match, (match) => {
      const ph = `__ROLE_${counter}__`;
      placeholders[ph] = `<span class="font-medium text-slate-700 border-b border-dotted border-slate-300 cursor-help transition-colors hover:text-indigo-600 hover:border-indigo-600" title="${r.title}">${match}</span>`;
      counter++;
      return ph;
    });
  });

  for (const [ph, html] of Object.entries(placeholders)) {
    result = result.replace(ph, html);
  }

  return result;
}

function formatTitleCase(str) {
  if (!str) return '';
  const exactCase = {
    'nwsdb': 'NWSDB', 'gm': 'GM', 'dgm': 'DGM', 'agm': 'AGM', 'vat': 'VAT', 'gosl': 'GOSL',
    'npc': 'NPC', 'cida': 'CIDA', 'dpc': 'DPC', 'rpc': 'RPC', 'pc': 'PC', 'ho': 'HO',
    'rsc': 'RSC', 'ce': 'CE', 'ae': 'AE', 'de': 'DE', 'oic': 'OIC', 'sm': 'SM', 'cao': 'CAO',
    'ao': 'AO', 'ppc': 'PPC', 'rmb': 'RMB', 'smm': 'SMM', 'gw': 'GW', 'cipc': 'CIPC', 'clo': 'CLO',
    'ca': 'CA', 'acct': 'Acct', 'hlpc': 'HLPC', 'shlpc': 'SHLPC', 'mpc': 'MPC',
    'pd': 'PD', 'hr': 'HR', 'ir': 'IR', 't&c': 'T&C', 'm&e': 'M&E', 'cs': 'CS', 'wsp': 'WSP', 'sew': 'SEW',
    'addl': 'Addl', 'o&m': 'O&M'
  };
  
  return str.toLowerCase().replace(/[a-z&]+/g, match => {
    if (exactCase[match]) return exactCase[match];
    return match.charAt(0).toUpperCase() + match.slice(1);
  });
}

function splitTitle(title) {
  const formatted = formatTitleCase(title);
  const match = formatted.match(/^([\d.]+)\s*(.*)$/);
  if (match) {
    return { num: match[1], text: match[2] };
  }
  return { num: null, text: formatted };
}

function populateSidebar() {
  const sidebar = document.getElementById('sidebar-list');
  sidebar.innerHTML = '';

  let currentSection = '';

  DELEGATION_DATA.pages.forEach((page, index) => {
    if (page.section !== currentSection) {
      const secDiv = document.createElement('div');
      secDiv.className = 'mt-5 mb-2 px-3 text-[12px] font-extrabold text-slate-500 opacity-0 translate-y-2 sidebar-element flex items-center gap-2.5';
      
      let secText = formatTitleCase(page.section);
      let words = secText.split(' ');
      if (words.length > 5) secText = words.slice(0, 5).join(' ') + '...';

      secDiv.innerHTML = `<div class="bg-slate-100 p-1.5 rounded-lg"><i data-lucide="folder-open" class="w-4 h-4 text-indigo-500"></i></div> <span class="tracking-wide">${secText}</span>`;
      sidebar.appendChild(secDiv);
      currentSection = page.section;
    }

    const btn = document.createElement('button');
    btn.id = `nav-btn-${page.pageNumber}-${btoa(page.title).substring(0,10)}`;
    btn.className = 'w-full text-left px-2.5 py-2 mb-1 bg-transparent hover:bg-white hover:shadow-sm text-slate-600 hover:text-indigo-600 rounded-xl transition-all border border-transparent hover:border-indigo-100 opacity-0 translate-y-2 sidebar-element group flex items-center';
    btn.onclick = () => loadPage(page.title);
    
    const { num, text } = splitTitle(page.title);
    const numHtml = `<span class="w-[2.2rem] flex-shrink-0 font-extrabold text-slate-400 group-hover:text-indigo-500 text-[11.5px] tracking-tight whitespace-nowrap">${num || ''}</span>`;
    const divider = `<div class="w-[1px] h-3.5 ${num ? 'bg-slate-200 group-hover:bg-indigo-200' : 'bg-transparent'} mx-1.5 flex-shrink-0"></div>`;

    btn.innerHTML = `
      <div class="flex items-center w-full">
        <div class="flex-1 flex min-w-0 items-center">
          ${numHtml}
          ${divider}
          <span class="text-[12.5px] font-medium truncate flex-1 pl-1 leading-snug">${text}</span>
        </div>
        <span class="text-[9.5px] font-extrabold bg-slate-100 group-hover:bg-indigo-50 text-slate-400 group-hover:text-indigo-600 px-1.5 py-0.5 rounded ml-2 transition-colors">P${page.pageNumber}</span>
      </div>
    `;
    sidebar.appendChild(btn);
  });

  lucide.createIcons();
  gsap.to(".sidebar-element", { opacity: 1, y: 0, duration: 0.3, stagger: 0.015 });
}

function highlightSidebar(title) {
  document.querySelectorAll('#sidebar-list button').forEach(b => {
    b.classList.remove('bg-blue-50', 'text-blue-700', 'border-blue-100', 'shadow-sm', 'ring-1', 'ring-blue-100');
    b.classList.add('bg-white', 'text-slate-600', 'border-transparent');
    const pgBadge = b.querySelector('span:first-child');
    pgBadge.classList.remove('bg-blue-600', 'text-white', 'shadow-md', 'border-blue-600');
    pgBadge.classList.add('bg-slate-100', 'text-slate-500', 'border-slate-200');
  });
  
  const page = DELEGATION_DATA.pages.find(p => p.title === title);
  if (page) {
    const targetId = `nav-btn-${page.pageNumber}-${btoa(title).substring(0,10)}`;
    const btn = document.getElementById(targetId);
    if (btn) {
      btn.classList.add('bg-blue-50', 'text-blue-700', 'border-blue-100', 'shadow-sm', 'ring-1', 'ring-blue-100');
      btn.classList.remove('bg-white', 'text-slate-600', 'border-transparent');
      const pgBadge = btn.querySelector('span:first-child');
      pgBadge.classList.add('bg-blue-600', 'text-white', 'shadow-md', 'border-blue-600');
      pgBadge.classList.remove('bg-slate-100', 'text-slate-500', 'border-slate-200');
    }
  }
}

function renderTable(columns, rows) {
  const thHtml = columns.map(col => `<th class="px-3 py-1.5 border-b border-slate-200 bg-slate-100/80 text-[11px] font-bold text-slate-600 capitalize tracking-wide text-left shadow-sm">${col}</th>`).join('');
  
  let trHtml = '';
  let pendingNotes = [];

  const flushNotes = () => {
    if (pendingNotes.length > 0) {
      const html = `<tr><td colspan="${columns.length}" class="p-0 border-b border-slate-200 bg-amber-50/10"><div class="px-3 pb-2 pt-0.5">${getNotesHtml(pendingNotes, "Instructions & Conditions", true)}</div></td></tr>`;
      pendingNotes = [];
      return html;
    }
    return '';
  };

  rows.forEach(row => {
    if (row[0] && row[0].startsWith("NOTE:")) {
      pendingNotes.push(row[0].substring(5).trim());
    } else {
      trHtml += flushNotes();
      
      const isHeaderRow = row.length > 1 && (row.slice(1).every(cell => !cell || cell.trim() === "") || row[0].startsWith("11.1.2 Approval"));
      if (isHeaderRow) {
        const extraBadges = row.slice(1).filter(c => c && c.trim() !== "").map(c => `<span class="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md text-[10.5px] font-bold shadow-sm">${formatTitleCase(c)}</span>`).join('');
        const formattedHeader = formatTitleCase(row[0]);
        trHtml += `<tr class="bg-gradient-to-r from-indigo-50/80 to-transparent border-l-4 border-indigo-500 hover:bg-indigo-50 transition-colors">
                  <td colspan="${columns.length}" class="px-3 py-2 text-[13px] font-extrabold text-indigo-900 tracking-wide border-b border-indigo-100/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2.5">
                        <div class="bg-indigo-100 p-1.5 rounded-lg shadow-sm"><i data-lucide="chevron-right" class="w-4 h-4 text-indigo-600 flex-shrink-0"></i></div>
                        <span class="drop-shadow-sm">${formattedHeader}</span>
                      </div>
                      ${extraBadges ? `<div class="flex gap-2 flex-shrink-0 ml-4">${extraBadges}</div>` : ''}
                    </div>
                  </td>
                </tr>`;
      } else {
        const tdHtml = row.map((cell, idx) => {
          let cellContent = formatTitleCase(cell);
          if (idx > 0) {
             cellContent = colorizeRoles(cellContent);
          }

          if (idx === 0 && cellContent.includes('Rs.')) {
            const match = cellContent.match(/^(.*?)(Rs\.\s*[\d,.\/]+.*)$/i);
            if (match) {
              return `<td class="px-4 py-2.5 text-[12.5px] text-slate-600 align-middle border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                        <div class="grid grid-cols-[3.5rem_1fr] items-center gap-2">
                          ${match[1].trim() ? `<span class="text-slate-500 whitespace-nowrap">${match[1].trim()}</span>` : `<span></span>`}
                          <span class="inline-flex items-center gap-1.5 text-slate-800 font-bold whitespace-nowrap"><i data-lucide="banknote" class="w-3.5 h-3.5 text-slate-400"></i> ${match[2].trim()}</span>
                        </div>
                      </td>`;
            }
          }
          return `<td class="px-4 py-2.5 text-[12px] font-medium text-slate-600 align-middle border-b border-slate-100 hover:bg-slate-50 transition-colors leading-relaxed group-hover:bg-slate-50/50">${cellContent.replace(/\n/g, '<br>')}</td>`;
        }).join('');
        trHtml += `<tr class="group transition-colors">${tdHtml}</tr>`;
      }
    }
  });

  trHtml += flushNotes();

  return `
    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ring-1 ring-slate-200/50">
      <table class="w-full text-left table-fixed">
        <thead><tr>${thHtml}</tr></thead>
        <tbody>${trHtml}</tbody>
      </table>
    </div>
  `;
}

function getNotesHtml(notes, titleText = "Notes & Conditions", isInline = false) {
  if (!notes || notes.length === 0) return '';
  const list = notes.map(n => `<li class="text-[12.5px] text-slate-600 mb-2.5 flex items-start gap-2.5"><i data-lucide="info" class="w-4 h-4 mt-0.5 flex-shrink-0 text-slate-400"></i><span class="leading-relaxed font-medium">${n}</span></li>`).join('');
  return `
    <div class="${isInline ? 'mt-1' : 'mt-4'} py-4 px-5 bg-slate-50 border-l-4 border-slate-300 rounded-r-2xl">
      <h4 class="text-[12px] font-extrabold text-slate-700 uppercase tracking-widest mb-3.5 flex items-center gap-2"><i data-lucide="alert-circle" class="w-4 h-4 text-slate-500"></i> ${titleText}</h4>
      <ul class="flex flex-col gap-1">${list}</ul>
    </div>
  `;
}

function loadPage(title) {
  currentLoadedPageTitle = title;
  const page = DELEGATION_DATA.pages.find(p => p.title === title);
  if (!page) return;

  document.getElementById('global-search').value = '';
  document.getElementById('clear-search-btn').classList.add('hidden');
  highlightSidebar(title);

  const container = document.getElementById('main-content');
  let contentHtml = '';

  if (page.type === 'text') {
    contentHtml = `
      <div class="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm page-element opacity-0 translate-y-4">
        ${page.content.map(p => {
          let indentClass = '';
          let icon = 'chevron-right';
          let iconColor = 'text-blue-400';
          let textClass = 'text-[14px] text-slate-700 leading-loose';
          let matchSpaces = p.match(/^(\s+)/);
          
          if (matchSpaces) {
            const spaces = matchSpaces[1].length;
            if (spaces >= 7) { indentClass = 'ml-12'; icon = 'minus'; iconColor = 'text-slate-400'; }
            else if (spaces >= 3) { indentClass = 'ml-6'; icon = 'circle'; iconColor = 'text-blue-300 w-2 h-2 mt-2'; }
          }
          
          let cleanText = p.trim();
          
          if (/^(\d+\.\d+|\d+\.)\s+[A-Z]/.test(cleanText)) {
             textClass = 'text-[16px] font-extrabold text-slate-800 tracking-wide mt-8 mb-4 border-b border-slate-100 pb-2';
             icon = 'bookmark';
             iconColor = 'text-indigo-500 mt-0.5';
          } else if (/^\d+\)/.test(cleanText)) {
             textClass = 'text-[14.5px] font-bold text-slate-800 mt-5';
             iconColor = 'text-blue-600 mt-0.5';
          }
          
          return `<p class="mb-3 last:mb-0 ${textClass} ${indentClass} flex items-start gap-3 transition-colors hover:bg-slate-50/50 p-1.5 rounded-lg -ml-1.5"><i data-lucide="${icon}" class="w-4 h-4 ${iconColor} mt-1 flex-shrink-0"></i> <span>${cleanText.replace(/\n/g, '<br>')}</span></p>`;
        }).join('')}
      </div>
    `;
  } else if (page.type === 'table') {
    if (page.preNotes && page.preNotes.length > 0) {
      contentHtml += `<div class="page-element opacity-0 translate-y-4 mb-5">${getNotesHtml(page.preNotes, "Pre-requisites & Instructions")}</div>`;
    }
    contentHtml += `<div class="page-element opacity-0 translate-y-4">${renderTable(page.columns, page.rows)}</div>`;
    if (page.notes && page.notes.length > 0) {
      contentHtml += `<div class="page-element opacity-0 translate-y-4">${getNotesHtml(page.notes)}</div>`;
    }
  }

  const { num, text } = splitTitle(page.title);
  
  container.innerHTML = `
    <div class="mb-5 page-element opacity-0 translate-y-4">
      <div class="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[11px] font-bold capitalize tracking-wide mb-3 border border-blue-100 shadow-sm">
        <i data-lucide="bookmark" class="w-3.5 h-3.5"></i> ${formatTitleCase(page.section)}
      </div>
      <h2 class="text-3xl font-extrabold text-slate-800 tracking-tight flex flex-col md:flex-row md:items-center gap-3">
        ${num ? `<span class="bg-slate-800 text-white px-3 py-1 rounded-xl shadow-md text-2xl">${num}</span>` : ''} 
        <span>${text}</span>
      </h2>
    </div>
    ${contentHtml}
  `;
  
  lucide.createIcons();

  gsap.to(".page-element", {
    opacity: 1,
    y: 0,
    duration: 0.5,
    stagger: 0.08,
    ease: "back.out(1.2)"
  });
}

function handleSearch() {
  const q = document.getElementById('global-search').value.toLowerCase().trim();
  const clearBtn = document.getElementById('clear-search-btn');
  const container = document.getElementById('main-content');

  if (!q) {
    clearBtn.classList.add('hidden');
    if (currentLoadedPageTitle) loadPage(currentLoadedPageTitle);
    return;
  }
  
  clearBtn.classList.remove('hidden');
  document.querySelectorAll('#sidebar-list button').forEach(b => {
    b.classList.remove('bg-blue-50', 'text-blue-700', 'border-blue-100', 'shadow-sm', 'ring-1', 'ring-blue-100');
    b.classList.add('bg-white', 'text-slate-600', 'border-transparent');
    const pgBadge = b.querySelector('span:first-child');
    pgBadge.classList.remove('bg-blue-600', 'text-white', 'shadow-md', 'border-blue-600');
    pgBadge.classList.add('bg-slate-100', 'text-slate-500', 'border-slate-200');
  });

  const queryNumber = parseFloat(q.replace(/,/g, ''));
  const isQueryNumber = !isNaN(queryNumber);

  let groupedResults = {};
  let matchCount = 0;

  DELEGATION_DATA.pages.forEach(page => {
    let pageMatched = false;
    let localHtml = '';
    const titleMatches = page.title.toLowerCase().includes(q) || page.section.toLowerCase().includes(q);

    if (page.type === 'text') {
      const matchedParas = page.content.filter(p => p.toLowerCase().includes(q) || titleMatches);
      if (matchedParas.length > 0) {
        matchCount += matchedParas.length;
        pageMatched = true;
        localHtml += `<div class="bg-slate-50 p-5 rounded-xl border border-slate-200 shadow-inner mt-4">`;
        localHtml += matchedParas.map(p => `<p class="mb-3 last:mb-0 text-sm text-slate-700 leading-relaxed border-l-4 border-blue-500 pl-4 py-1 bg-white rounded-r-lg shadow-sm">${p}</p>`).join('');
        localHtml += `</div>`;
      }
    } else if (page.type === 'table') {
      const matchedRows = [];
      let currentHeaderRow = null;
      let currentHeaderNotes = [];
      let headerMatched = false;
      let addedHeader = false;

      page.rows.forEach(row => {
        const isHeaderRow = row.length > 1 && (row.slice(1).every(cell => !cell || cell.trim() === "") || row[0].startsWith("11.1.2 Approval"));
        
        if (isHeaderRow) {
          currentHeaderRow = row;
          currentHeaderNotes = [];
          const thisHeaderMatches = row[0].toLowerCase().includes(q);
          const isSubHeader = /^(\([a-z]\)|[a-z]\.)/i.test(row[0].trim());
          if (isSubHeader) {
            headerMatched = headerMatched || thisHeaderMatches;
          } else {
            headerMatched = titleMatches || thisHeaderMatches;
          }
          addedHeader = false;
          
          if (headerMatched) {
            matchedRows.push(row);
            addedHeader = true;
          }
        } else if (row[0] && row[0].startsWith("NOTE:")) {
          const noteMatch = row[0].toLowerCase().includes(q) || titleMatches || headerMatched;
          if (currentHeaderRow && !addedHeader) {
            currentHeaderNotes.push(row);
          }
          
          if (noteMatch) {
             if (currentHeaderRow && !addedHeader) {
                matchedRows.push(currentHeaderRow);
                matchedRows.push(...currentHeaderNotes);
                addedHeader = true;
             } else if (addedHeader) {
                if (!matchedRows.includes(row)) matchedRows.push(row);
             } else {
                matchedRows.push(row);
             }
          } else if (addedHeader) {
             if (!matchedRows.includes(row)) matchedRows.push(row);
          }
        } else {
          let rowMatch = false;
          if (titleMatches || headerMatched) {
            rowMatch = true;
          } else {
            if (row.some(cell => cell.toLowerCase().includes(q))) rowMatch = true;
            if (!rowMatch && isQueryNumber) {
              row.forEach(cell => {
                const cellText = cell.toLowerCase().replace(/,/g, '');
                if (cellText.includes(queryNumber.toString())) rowMatch = true;
              });
            }
          }

          if (rowMatch) {
            if (currentHeaderRow && !addedHeader) {
               matchedRows.push(currentHeaderRow);
               matchedRows.push(...currentHeaderNotes);
               addedHeader = true;
            }
            matchedRows.push(row);
          }
        }
      });

      const matchedNotes = (page.notes || []).filter(n => n.toLowerCase().includes(q) || titleMatches);
      const matchedPreNotes = (page.preNotes || []).filter(n => n.toLowerCase().includes(q) || titleMatches);
      
      if (matchedRows.length > 0 || matchedNotes.length > 0 || matchedPreNotes.length > 0) {
        pageMatched = true;
        matchCount += (matchedRows.length + matchedNotes.length + matchedPreNotes.length);
        if (matchedPreNotes.length > 0) {
          localHtml += getNotesHtml(matchedPreNotes, "Pre-requisites & Instructions");
        }
        if (matchedRows.length > 0) {
          localHtml += `<div class="mt-4">${renderTable(page.columns, matchedRows)}</div>`;
        }
        if (matchedNotes.length > 0) {
          localHtml += getNotesHtml(matchedNotes);
        }
      }
    }

    if (pageMatched) {
      if (!groupedResults[page.section]) {
        groupedResults[page.section] = [];
      }
      groupedResults[page.section].push({ page, localHtml });
    }
  });

  if (matchCount === 0) {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center h-[60vh] text-slate-400 search-result opacity-0">
        <div class="bg-slate-100 p-6 rounded-full mb-5 shadow-inner">
          <i data-lucide="search-x" class="w-12 h-12 text-slate-300"></i>
        </div>
        <h3 class="text-lg font-bold text-slate-700 mb-1">No matches found</h3>
        <p class="text-sm font-medium text-slate-500">We couldn't find anything for "<span class="text-slate-800">${q}</span>"</p>
      </div>
    `;
    lucide.createIcons();
    gsap.to(".search-result", { opacity: 1, duration: 0.3 });
    return;
  }

  let resultsHtml = '';
  for (const [section, items] of Object.entries(groupedResults)) {
    resultsHtml += `
      <div class="mb-10 search-section-group opacity-0 translate-y-4 border border-blue-100 rounded-2xl bg-white shadow-md overflow-hidden">
        <div class="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-4 flex items-center gap-3">
           <div class="bg-white/20 backdrop-blur-md text-white p-2 rounded-xl shadow-sm">
              <i data-lucide="layers" class="w-5 h-5"></i>
           </div>
           <h2 class="text-[13px] md:text-[15px] font-extrabold text-white tracking-widest uppercase shadow-sm">${section}</h2>
        </div>
        <div class="p-6 flex flex-col gap-8 bg-slate-50/30">
    `;
    
    items.forEach(item => {
      const { num, text } = splitTitle(item.page.title);
      resultsHtml += `
        <div class="search-result relative">
          <div class="flex flex-col md:flex-row md:items-center gap-3 mb-4">
            <span class="w-14 text-center flex-shrink-0 bg-slate-800 text-white px-2 py-1 rounded-lg text-[11px] font-bold shadow-md">PG ${item.page.pageNumber}</span>
            <h3 class="text-[15px] font-bold text-slate-800 cursor-pointer hover:text-blue-600 transition-all inline-flex items-center gap-2 group bg-white px-4 py-1.5 rounded-xl border border-slate-200 shadow-sm hover:shadow hover:border-blue-300" onclick="loadPage('${item.page.title.replace(/'/g, "\\'")}')">
              ${num ? `<span class="text-blue-600 font-extrabold">${num}</span> <div class="w-[1px] h-3 bg-slate-300 mx-1"></div>` : ''} 
              <span class="truncate">${text}</span> 
              <i data-lucide="arrow-right-circle" class="w-4 h-4 text-blue-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all ml-1"></i>
            </h3>
          </div>
          <div class="ml-0 md:ml-[4.5rem]">
            ${item.localHtml}
          </div>
        </div>
      `;
    });
    
    resultsHtml += `</div></div>`;
  }

  container.innerHTML = `
    <div class="mb-8 search-result opacity-0 translate-y-4">
      <h2 class="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
        <div class="bg-blue-100 text-blue-600 p-2 rounded-xl"><i data-lucide="search" class="w-6 h-6"></i></div>
        Search Results
      </h2>
      <p class="text-[15px] font-medium text-slate-500 mt-3 flex items-center gap-2">
        <span class="bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md font-bold">${matchCount}</span> 
        matching items for <span class="text-slate-800 bg-amber-100 px-2 py-0.5 rounded-md font-bold">"${q}"</span>.
      </p>
    </div>
    <div class="max-w-full">
      ${resultsHtml}
    </div>
  `;
  
  lucide.createIcons();
  
  gsap.to(".search-section-group", {
    opacity: 1,
    y: 0,
    duration: 0.5,
    stagger: 0.1,
    ease: "power3.out"
  });
  
  gsap.to(".search-result", {
    opacity: 1,
    y: 0,
    duration: 0.4,
    stagger: 0.05,
    ease: "power2.out",
    delay: 0.2
  });
}

function clearSearch() {
  document.getElementById('global-search').value = '';
  document.getElementById('clear-search-btn').classList.add('hidden');
  if (currentLoadedPageTitle) {
    loadPage(currentLoadedPageTitle);
  } else if (DELEGATION_DATA.pages.length > 0) {
    loadPage(DELEGATION_DATA.pages[0].title);
  }
}

function showFlowchart() {
  const container = document.getElementById('flowchart-container');
  container.classList.remove('hidden');
  
  const mermaidDiv = container.querySelector('.mermaid');
  if (!mermaidDiv.getAttribute('data-processed')) {
    mermaidDiv.innerHTML = `
      graph TD
        classDef unified fill:#f8fafc,stroke:#cbd5e1,stroke-width:1px,color:#475569

        subgraph "Payment Approval Authority"
            GM["General Manager"]:::unified
            AGM["Additional General Manager"]:::unified
            DGM["Deputy General Manager"]:::unified
            AsGM["Asst. General Manager"]:::unified
            MGR["Manager O&M"]:::unified
            GM --> AGM
            AGM --> DGM
            DGM --> AsGM
            AsGM --> MGR
        end

        subgraph "Certification Authority"
            CA["Chief Accountant / Acct"]:::unified
        end

        PaymentRequest["Payment Request / Advance"]:::unified --> MGR
        PaymentRequest --> AsGM
        PaymentRequest --> DGM
        PaymentRequest --> AGM
        PaymentRequest --> GM

        MGR -.-> CA
        AsGM -.-> CA
        DGM -.-> CA
        AGM -.-> CA
        GM -.-> CA

        CA --> Final["Final Settlement & Audit"]:::unified
    `;
    mermaid.initialize({ startOnLoad: false, theme: 'base', themeVariables: { fontFamily: 'Outfit, sans-serif' } });
    mermaid.init(undefined, mermaidDiv);
  }
}

function hideFlowchart() {
  document.getElementById('flowchart-container').classList.add('hidden');
}
