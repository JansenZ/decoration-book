// 装修宝典主脚本

// 章节配置
const CHAPTERS = [
    { id: 'intro', title: '📋 开篇：装修前的准备', file: 'chapters/00-intro.md' },
    { id: 'windows', title: '🪟 第一章：系统门窗完全指南', file: 'chapters/01-windows.md' },
    { id: 'hydro', title: '💧 第二章：水电工程详解', file: 'chapters/02-hydro-electric.md' },
    { id: 'carpentry', title: '🔨 第三章：木工工艺指南', file: 'chapters/03-carpentry.md' },
    { id: 'tiling', title: '🧱 第四章：瓦工铺贴指南', file: 'chapters/04-tiling.md' },
    { id: 'painting', title: '🎨 第五章：油工涂装指南', file: 'chapters/05-painting.md' },
    { id: 'hvac', title: '❄️ 第六章：中央空调/风管机', file: 'chapters/06-hvac.md' },
    { id: 'smart', title: '📱 第七章：智能家居（米家）', file: 'chapters/07-smart-home.md' },
    { id: 'furniture', title: '🛋️ 第八章：家具家电选购', file: 'chapters/08-furniture.md' },
    { id: 'budget', title: '💰 第九章：装修预算与合同', file: 'chapters/09-budget.md' },
    { id: 'acceptance', title: '✅ 第十章：验收清单汇总', file: 'chapters/10-acceptance.md' }
];

// 渲染目录
function renderTOC() {
    const chapterList = document.getElementById('chapterList');
    const chapterCount = document.getElementById('chapterCount');
    
    if (!chapterList) return;
    
    chapterCount.textContent = CHAPTERS.length;
    
    CHAPTERS.forEach((chapter, index) => {
        const item = document.createElement('li');
        item.className = 'chapter-item';
        
        const link = document.createElement('a');
        link.className = 'chapter-link';
        link.href = `#${chapter.id}`;
        link.dataset.file = chapter.file;
        
        link.innerHTML = `
            <span class="chapter-num">${index + 1}</span>
            ${chapter.title}
        `;
        
        link.addEventListener('click', (e) => {
            e.preventDefault();
            loadChapter(chapter);
            
            document.querySelectorAll('.chapter-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
        
        item.appendChild(link);
        chapterList.appendChild(item);
    });
}

// 加载章节
async function loadChapter(chapter) {
    const content = document.getElementById('content');
    if (!content) return;
    
    content.innerHTML = '<div class="loading">加载中...</div>';
    
    try {
        const response = await fetch(chapter.file);
        if (!response.ok) {
            throw new Error(`无法加载 ${chapter.file}`);
        }
        
        const markdown = await response.text();
        const html = parseMarkdown(markdown);
        
        content.innerHTML = `<div class="markdown-body">${html}</div>`;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
    } catch (error) {
        content.innerHTML = `
            <div class="error">
                <h2>加载失败</h2>
                <p>${error.message}</p>
            </div>
        `;
    }
}

// Markdown 解析器
function parseMarkdown(md) {
    let html = md;
    
    // 保护代码块
    const codeBlocks = [];
    html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
        codeBlocks.push(`<pre><code class="language-${lang || ''}">${code}</code></pre>`);
        return `%%CODE${codeBlocks.length - 1}%%`;
    });
    
    // 保护提示框
    const tips = [];
    html = html.replace(/::: tip\n([\s\S]*?)\n:::/g, (m, c) => {
        tips.push(`<div class="tip"><div class="tip-title">💡 小贴士</div><p>${c}</p></div>`);
        return `%%TIP${tips.length - 1}%%`;
    });
    html = html.replace(/::: warning\n([\s\S]*?)\n:::/g, (m, c) => {
        tips.push(`<div class="warning"><div class="warning-title">⚠️ 注意</div><p>${c}</p></div>`);
        return `%%WARN${tips.length - 1}%%`;
    });
    html = html.replace(/::: danger\n([\s\S]*?)\n:::/g, (m, c) => {
        tips.push(`<div class="danger"><div class="danger-title">❌ 警告</div><p>${c}</p></div>`);
        return `%%DANGER${tips.length - 1}%%`;
    });
    
    // 引用
    html = html.replace(/^> (.*$)/gm, '<blockquote><p>$1</p></blockquote>');
    
    // 标题
    html = html.replace(/^#### (.*$)/gm, '<h4>$1</h4>');
    html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');
    
    // 粗体斜体
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // 表格
    html = parseTables(html);
    
    // 列表
    html = html.replace(/^[\-\*] (.*$)/gm, '<li>$1</li>');
    html = html.replace(/^\d+\. (.*$)/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>\n?)+/g, m => `<ul>${m}</ul>`);
    
    // 链接图片
    html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>');
    html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1">');
    
    // 水平线
    html = html.replace(/^---$/gm, '<hr>');
    
    // 段落
    const lines = html.split('\n').filter(l => l.trim());
    const result = [];
    let inP = false;
    
    for (const line of lines) {
        if (line.startsWith('<')) {
            if (inP) { result.push('</p>'); inP = false; }
            result.push(line);
            continue;
        }
        if (!inP) { result.push('<p>' + line); inP = true; }
        else { result.push(' ' + line); }
    }
    if (inP) result.push('</p>');
    
    html = result.join('');
    
    // 恢复
    codeBlocks.forEach((b, i) => html = html.replace(`%%CODE${i}%%`, b));
    tips.forEach((b, i) => {
        if (b.includes('tip')) html = html.replace(`%%TIP${i}%%`, b);
        else if (b.includes('warning')) html = html.replace(`%%WARN${i}%%`, b);
        else html = html.replace(`%%DANGER${i}%%`, b);
    });
    
    return html;
}

// 表格解析
function parseTables(html) {
    const lines = html.split('\n');
    let inTable = false;
    let table = '';
    let result = [];
    
    for (const line of lines) {
        if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
            if (!inTable) {
                inTable = true;
                const cells = line.split('|').filter(c => c.trim());
                table = '<table><thead><tr>';
                cells.forEach(c => table += `<th>${c.trim()}</th>`);
                table += '</tr></thead><tbody>';
            } else if (!line.match(/^[\|\-:\s]+$/)) {
                const cells = line.split('|').filter(c => c.trim());
                table += '<tr>';
                cells.forEach(c => table += `<td>${c.trim()}</td>`);
                table += '</tr>';
            }
        } else {
            if (inTable) {
                table += '</tbody></table>';
                result.push(table);
                inTable = false;
                table = '';
            }
            if (line.trim()) result.push(line);
        }
    }
    if (inTable) {
        table += '</tbody></table>';
        result.push(table);
    }
    return result.join('\n');
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    renderTOC();
    if (CHAPTERS.length > 0) {
        setTimeout(() => {
            loadChapter(CHAPTERS[0]);
            document.querySelector('.chapter-link')?.classList.add('active');
        }, 100);
    }
});
