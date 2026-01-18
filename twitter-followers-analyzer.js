/**
 * ╔══════════════════════════════════════════════════════════════════════════════╗
 * ║                    TWITTER/X FOLLOWERS ANALYZER v2.0                        ║
 * ║                                                                              ║
 * ║  Analisa quem você segue e quem te segue de volta no Twitter/X              ║
 * ╚══════════════════════════════════════════════════════════════════════════════╝
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 *                              INSTRUÇÕES DE USO
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * O script funciona em 2 EXECUÇÕES SEPARADAS:
 * 
 * ────────────────────────────────────────────────────────────────────────────────
 * EXECUÇÃO 1 - Página "SEGUINDO"
 * ────────────────────────────────────────────────────────────────────────────────
 * 
 * 1. Acesse: https://twitter.com/SEU_USERNAME/following
 * 2. Abra o Console (F12 → aba Console)
 * 3. Cole este código e pressione Enter
 * 4. AGUARDE até aparecer "ETAPA 1 CONCLUÍDA"
 * 
 * ────────────────────────────────────────────────────────────────────────────────
 * EXECUÇÃO 2 - Página "SEGUIDORES"
 * ────────────────────────────────────────────────────────────────────────────────
 * 
 * 5. Acesse: https://twitter.com/SEU_USERNAME/followers
 * 6. Cole este MESMO código novamente e pressione Enter
 * 7. AGUARDE até ver o resultado e o download do arquivo .txt
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * ⚠️  AVISOS:
 *     - Mantenha a aba em foco durante a execução
 *     - Não role a página manualmente
 *     - Os dados ficam salvos no navegador, então você pode fazer a 
 *       segunda execução a qualquer momento (mesmo fechando o navegador)
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

(async function TwitterFollowersAnalyzer() {
    'use strict';

    // ═══════════════════════════════════════════════════════════════════════════
    // CONFIGURAÇÕES
    // ═══════════════════════════════════════════════════════════════════════════

    const CONFIG = {
        SCROLL_DELAY_MIN: 1000,
        SCROLL_DELAY_MAX: 2000,
        MAX_RETRIES_WITHOUT_NEW_USERS: 6,
        END_DETECTION_DELAY: 2500,
        SCROLL_AMOUNT: 600,
        STORAGE_KEY: 'twitter_analyzer_following_data'
    };

    // ═══════════════════════════════════════════════════════════════════════════
    // ESTILOS DO CONSOLE
    // ═══════════════════════════════════════════════════════════════════════════

    const STYLES = {
        header: 'background: linear-gradient(90deg, #1DA1F2, #0D8BD9); color: white; padding: 12px 24px; font-size: 18px; font-weight: bold; border-radius: 8px;',
        success: 'background: #00BA7C; color: white; padding: 6px 12px; font-weight: bold; border-radius: 4px;',
        warning: 'background: #FFD400; color: black; padding: 6px 12px; font-weight: bold; border-radius: 4px;',
        error: 'background: #F4212E; color: white; padding: 6px 12px; font-weight: bold; border-radius: 4px;',
        info: 'background: #1DA1F2; color: white; padding: 6px 12px; border-radius: 4px;',
        stats: 'background: #794BC4; color: white; padding: 6px 12px; font-weight: bold; border-radius: 4px;',
        step: 'background: #FF6B00; color: white; padding: 8px 16px; font-weight: bold; border-radius: 4px; font-size: 14px;',
        progress: 'color: #1DA1F2;',
        notFollowing: 'color: #F4212E; font-weight: bold;'
    };

    // ═══════════════════════════════════════════════════════════════════════════
    // FUNÇÕES UTILITÁRIAS
    // ═══════════════════════════════════════════════════════════════════════════

    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const randomDelay = () => Math.floor(Math.random() * (CONFIG.SCROLL_DELAY_MAX - CONFIG.SCROLL_DELAY_MIN + 1)) + CONFIG.SCROLL_DELAY_MIN;

    /**
     * Extrai usernames visíveis na página
     */
    function extractUsernames() {
        const usernames = new Set();

        // Método 1: Busca spans com @username
        document.querySelectorAll('span').forEach(span => {
            const text = span.textContent?.trim();
            if (text?.startsWith('@') && text.length > 1 && text.length <= 16) {
                const match = text.match(/^@([a-zA-Z0-9_]+)$/);
                if (match) {
                    usernames.add(match[1].toLowerCase());
                }
            }
        });

        // Método 2: Links de perfil
        document.querySelectorAll('a[role="link"]').forEach(link => {
            const href = link.getAttribute('href');
            if (href?.match(/^\/([a-zA-Z0-9_]{1,15})$/)) {
                const username = href.substring(1).toLowerCase();
                // Exclui páginas conhecidas do Twitter
                const excluded = ['home', 'explore', 'search', 'notifications', 'messages', 'settings', 'compose', 'i'];
                if (!excluded.includes(username)) {
                    usernames.add(username);
                }
            }
        });

        return usernames;
    }

    /**
     * Rola a página coletando usernames
     */
    async function scrollAndCollect(label) {
        console.log(`%c📜 Coletando ${label}...`, STYLES.info);
        console.log('%c   Não interaja com a página!', 'color: #888; font-style: italic;');

        const allUsernames = new Set();
        let retries = 0;
        let lastCount = 0;
        let totalScrolls = 0;

        // Começa do topo
        window.scrollTo(0, 0);
        await sleep(1000);

        while (retries < CONFIG.MAX_RETRIES_WITHOUT_NEW_USERS) {
            // Coleta usernames atuais
            extractUsernames().forEach(u => allUsernames.add(u));

            const currentCount = allUsernames.size;

            if (currentCount > lastCount) {
                retries = 0;
                if (totalScrolls % 5 === 0) {
                    console.log(`%c   ✓ ${currentCount} usuários encontrados...`, STYLES.progress);
                }
            } else {
                retries++;
            }

            lastCount = currentCount;
            totalScrolls++;

            // Rola
            window.scrollBy({ top: CONFIG.SCROLL_AMOUNT, behavior: 'smooth' });
            await sleep(randomDelay());
        }

        // Espera final e última coleta
        await sleep(CONFIG.END_DETECTION_DELAY);
        extractUsernames().forEach(u => allUsernames.add(u));

        console.log(`%c✅ ${label}: ${allUsernames.size} usuários coletados!`, STYLES.success);
        return allUsernames;
    }

    /**
     * Identifica o username atual
     */
    function getUsername() {
        const url = window.location.href;
        const match = url.match(/(?:twitter|x)\.com\/([a-zA-Z0-9_]+)\/(following|followers)/i);
        return match ? match[1] : null;
    }

    /**
     * Identifica em qual página está
     */
    function getCurrentPage() {
        const url = window.location.href;
        if (url.includes('/following')) return 'following';
        if (url.includes('/followers')) return 'followers';
        return null;
    }

    /**
     * Gera arquivo para download
     */
    function downloadResults(notFollowingBack, followingCount, followersCount, username) {
        const date = new Date().toLocaleString('pt-BR');
        const reciprocity = ((1 - notFollowingBack.length / followingCount) * 100).toFixed(1);

        let content = `════════════════════════════════════════════════════════════════════════════════
                    RELATÓRIO - QUEM NÃO TE SEGUE DE VOLTA
════════════════════════════════════════════════════════════════════════════════

📅 Data: ${date}
👤 Usuário: @${username}

════════════════════════════════════════════════════════════════════════════════
                                ESTATÍSTICAS
════════════════════════════════════════════════════════════════════════════════

   ➡️  Você segue:              ${followingCount.toString().padStart(6)} pessoas
   ⬅️  Te seguem:               ${followersCount.toString().padStart(6)} pessoas
   ❌ Não seguem de volta:      ${notFollowingBack.length.toString().padStart(6)} pessoas
   📊 Taxa de reciprocidade:    ${reciprocity.padStart(6)}%

════════════════════════════════════════════════════════════════════════════════
                    LISTA - NÃO TE SEGUEM DE VOLTA (${notFollowingBack.length})
════════════════════════════════════════════════════════════════════════════════

`;
        notFollowingBack.forEach((user, i) => {
            content += `${(i + 1).toString().padStart(4)}. @${user.padEnd(20)} https://twitter.com/${user}\n`;
        });

        content += `
════════════════════════════════════════════════════════════════════════════════
                              FIM DO RELATÓRIO
════════════════════════════════════════════════════════════════════════════════
`;

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nao_seguem_de_volta_@${username}_${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        return a.download;
    }

    /**
     * Exibe resultado final no console
     */
    function showResults(notFollowingBack, followingCount, followersCount, username) {
        const reciprocity = ((1 - notFollowingBack.length / followingCount) * 100).toFixed(1);

        console.log('\n');
        console.log('%c╔════════════════════════════════════════════════════════════════╗', 'color: #1DA1F2;');
        console.log('%c║              RESULTADO FINAL - ANÁLISE CONCLUÍDA              ║', STYLES.header);
        console.log('%c╚════════════════════════════════════════════════════════════════╝', 'color: #1DA1F2;');

        console.log('\n%c📊 ESTATÍSTICAS', STYLES.stats);
        console.log(`   👤 Usuário analisado: @${username}`);
        console.log(`   ➡️  Você segue: ${followingCount} pessoas`);
        console.log(`   ⬅️  Te seguem: ${followersCount} pessoas`);
        console.log(`   ❌ Não te seguem de volta: %c${notFollowingBack.length} pessoas`, STYLES.notFollowing);
        console.log(`   📈 Taxa de reciprocidade: ${reciprocity}%`);

        console.log('\n%c🚫 QUEM NÃO TE SEGUE DE VOLTA:', STYLES.warning);

        if (notFollowingBack.length === 0) {
            console.log('%c   🎉 Todos que você segue te seguem de volta!', STYLES.success);
        } else if (notFollowingBack.length <= 100) {
            notFollowingBack.forEach((user, i) => {
                console.log(`   %c${(i + 1).toString().padStart(3)}. @${user}`, STYLES.notFollowing, `→ https://twitter.com/${user}`);
            });
        } else {
            // Mostra apenas os primeiros 50 se a lista for muito grande
            console.log(`   (Mostrando 50 de ${notFollowingBack.length} - veja o arquivo .txt para lista completa)`);
            notFollowingBack.slice(0, 50).forEach((user, i) => {
                console.log(`   %c${(i + 1).toString().padStart(3)}. @${user}`, STYLES.notFollowing);
            });
            console.log(`   ... e mais ${notFollowingBack.length - 50} pessoas`);
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // EXECUÇÃO PRINCIPAL
    // ═══════════════════════════════════════════════════════════════════════════

    console.clear();
    console.log('%c🐦 TWITTER/X FOLLOWERS ANALYZER v2.0', STYLES.header);
    console.log('');

    const username = getUsername();
    const currentPage = getCurrentPage();

    // Validações
    if (!currentPage) {
        console.log('%c❌ ERRO: Página incorreta!', STYLES.error);
        console.log('%c   Você precisa estar em uma destas páginas:', 'color: #888;');
        console.log('%c   • https://twitter.com/SEU_USERNAME/following', STYLES.info);
        console.log('%c   • https://twitter.com/SEU_USERNAME/followers', STYLES.info);
        return;
    }

    if (!username) {
        console.log('%c❌ ERRO: Não foi possível identificar o usuário', STYLES.error);
        return;
    }

    console.log(`%c👤 Usuário: @${username}`, STYLES.success);
    console.log(`%c📍 Página atual: ${currentPage === 'following' ? 'SEGUINDO' : 'SEGUIDORES'}`, STYLES.info);
    console.log('');

    // ─────────────────────────────────────────────────────────────────────────
    // ETAPA 1: Página "SEGUINDO"
    // ─────────────────────────────────────────────────────────────────────────
    if (currentPage === 'following') {
        console.log('%c═══ ETAPA 1 DE 2: COLETANDO QUEM VOCÊ SEGUE ═══', STYLES.step);
        console.log('');

        const following = await scrollAndCollect('SEGUINDO');

        // Remove o próprio usuário se estiver na lista
        following.delete(username.toLowerCase());

        // Salva no localStorage
        const data = {
            following: Array.from(following),
            username: username,
            timestamp: Date.now()
        };
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(data));

        console.log('');
        console.log('%c════════════════════════════════════════════════════════════════', 'color: #00BA7C;');
        console.log('%c✅ ETAPA 1 CONCLUÍDA!', STYLES.success);
        console.log('%c════════════════════════════════════════════════════════════════', 'color: #00BA7C;');
        console.log('');
        console.log(`%c   📋 ${following.size} pessoas salvas`, 'color: #00BA7C; font-weight: bold;');
        console.log('');
        console.log('%c   PRÓXIMO PASSO:', STYLES.warning);
        console.log(`%c   1. Acesse: https://twitter.com/${username}/followers`, STYLES.info);
        console.log('%c   2. Cole este código novamente e pressione Enter', STYLES.info);
        console.log('');

        // ─────────────────────────────────────────────────────────────────────────
        // ETAPA 2: Página "SEGUIDORES"
        // ─────────────────────────────────────────────────────────────────────────
    } else if (currentPage === 'followers') {

        // Verifica se tem dados da etapa 1
        const storedData = localStorage.getItem(CONFIG.STORAGE_KEY);

        if (!storedData) {
            console.log('%c⚠️ DADOS DA ETAPA 1 NÃO ENCONTRADOS!', STYLES.warning);
            console.log('');
            console.log('%c   Você precisa fazer a ETAPA 1 primeiro:', 'color: #888;');
            console.log(`%c   1. Acesse: https://twitter.com/${username}/following`, STYLES.info);
            console.log('%c   2. Cole este código e aguarde terminar', STYLES.info);
            console.log('%c   3. Depois volte aqui e execute novamente', STYLES.info);
            return;
        }

        const data = JSON.parse(storedData);
        const followingSet = new Set(data.following);

        console.log(`%c📋 Dados carregados: ${followingSet.size} pessoas que você segue`, STYLES.success);
        console.log('');
        console.log('%c═══ ETAPA 2 DE 2: COLETANDO SEUS SEGUIDORES ═══', STYLES.step);
        console.log('');

        const followers = await scrollAndCollect('SEGUIDORES');

        // Remove o próprio usuário
        followers.delete(username.toLowerCase());

        // Limpa o localStorage
        localStorage.removeItem(CONFIG.STORAGE_KEY);

        // COMPARAÇÃO
        console.log('');
        console.log('%c🔍 Comparando listas...', STYLES.info);

        const notFollowingBack = [];
        followingSet.forEach(user => {
            if (!followers.has(user)) {
                notFollowingBack.push(user);
            }
        });

        // Ordena alfabeticamente
        notFollowingBack.sort();

        // Exibe resultado
        showResults(notFollowingBack, followingSet.size, followers.size, username);

        // Download do arquivo
        console.log('');
        const filename = downloadResults(notFollowingBack, followingSet.size, followers.size, username);
        console.log(`%c📥 Arquivo baixado: ${filename}`, STYLES.success);

        console.log('');
        console.log('%c════════════════════════════════════════════════════════════════', 'color: #00BA7C;');
        console.log('%c🎉 ANÁLISE 100% CONCLUÍDA!', STYLES.success);
        console.log('%c════════════════════════════════════════════════════════════════', 'color: #00BA7C;');
    }

})();
