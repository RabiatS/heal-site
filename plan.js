// Shows what stands behind the # and hands it to Heal. It works without the internet, keeps nothing and sends nothing.
(() => {
  const $ = id => document.getElementById(id);
  const words = text => { try { return decodeURIComponent(text.replace(/\+/g, ' ')).replace(/_/g, ' ').slice(0, 60); } catch { return ''; } };
  const much = text => text.replace('x', ' × ').replace(/(\d)s\b/, '$1 sec').replace(/@(\d+(?:\.\d+)?)\s*(lb|kg)s?/i, ', $1 $2');
  const big = text => text.charAt(0).toUpperCase() + text.slice(1);
  const units = { p: ' g protein', c: ' g carbs', f: ' g fat', kcal: ' calories' };
  const amount = text => text.replace(/^(\d+(?:\.\d+)?)\s*(kcal|p|c|f)$/i, (_, number, unit) => number + units[unit.toLowerCase()]);
  // One line of what an AI would change, in words. Heal has the last word on what it takes.
  const wish = part => {
    const [kind, ...rest] = part.split(',').map(words);
    if (kind === 'goal' && rest[0] === 'workouts') return `Goal: ${(rest[1] || '').replace(/x.*/, '')} workouts a week`;
    if (kind === 'goal') return `Goal: ${rest[0] || ''}, at ${rest[1] || ''} ${rest[2] || ''} a day`;
    if (kind === 'meal' || kind === 'food') return `${kind === 'meal' ? 'Planned' : 'Eaten'} ${rest[0] === 'daily' ? 'every day' : (rest[0] || '').split(' ').map(big).join(', ')}: ${rest.slice(1).map(amount).join(', ')}`;
    if (kind === 'workout') return `Workout: ${rest[0] || 'Plan'}${rest[1] ? `, ${rest[1].split(' ').map(big).join(', ')}` : ''}`;
    if (kind === 'exercise') return `${rest[0] || ''}, ${much(rest[1] || '')}`;
    return `${big(kind)}: ${rest.map(amount).join(', ')}`;
  };
  // Which AI the link says it is from. Only these names are ever shown, never the text out of the link. The same list as AIName in Heal.
  const names = { claude: 'Claude', chatgpt: 'ChatGPT', 'chat gpt': 'ChatGPT', gpt: 'ChatGPT', gemini: 'Gemini', copilot: 'Copilot', 'co pilot': 'Copilot', grok: 'Grok', perplexity: 'Perplexity',
    'meta ai': 'Meta AI', metaai: 'Meta AI', deepseek: 'DeepSeek', 'deep seek': 'DeepSeek', mistral: 'Mistral', 'le chat': 'Mistral', lechat: 'Mistral' };
  const around = 'by from ai app anthropic openai google microsoft github xai opus sonnet haiku fable pro flash plus mini o large thinking'.split(' ');
  const known = word => Object.hasOwn(names, word) ? names[word] : undefined;
  const said = part => { const at = part.indexOf(','), head = words(at < 0 ? part : part.slice(0, at)).trim(); return head.toLowerCase() === 'by' ? (at < 0 ? '' : words(part.slice(at + 1))) : at < 0 && /^by /i.test(head) ? head.slice(3) : null; };
  const read = text => {
    if (text.length > 40 || /[^\x00-\x7f]/.test(text)) return 'AI';
    const all = text.toLowerCase().match(/[a-z]+|[0-9]+/g) || [], found = new Set();
    for (let i = 0; i < all.length; i++) {
      const two = known(`${all[i]} ${all[i + 1]}`), one = known(all[i]);
      if (two) { found.add(two); i++; } else if (one) found.add(one); else if (!around.includes(all[i]) && !/^[0-9]/.test(all[i])) return 'AI';
    }
    return found.size === 1 ? [...found][0] : 'AI';
  };
  const show = () => {
    const raw = location.hash.slice(1), parts = raw.replace(/%3B/gi, ';').replace(/%2C/gi, ',').split(';'), isSetup = parts[0].toLowerCase() === 'heal';
    // Heal can show what arrived of a link that was cut off. A workout alone has to be whole.
    const isWhole = parts.at(-1).toLowerCase() === 'end';
    const lines = parts.slice(1, -1).filter(part => said(part) === null), from = new Set(parts.slice(1, -1).map(said).filter(name => name !== null).map(read));
    const ai = from.size === 1 ? [...from][0] : 'AI';
    // Only what can stand in a link goes on to the app.
    const ok = raw.length < 12000 && lines.length > 0 && (isWhole || isSetup) && /^[\w+\-.,;%@/()'*~!:&]*$/.test(raw);
    $('plan').hidden = $('open').hidden = !ok;
    if (!ok) { $('name').textContent = 'Open it in Heal'; if (raw) $('says').textContent = 'Part of this link is missing. Ask your AI to write it again.'; return; }
    const [name, days] = parts[0].split(',');
    // The heading is always ours. What a link calls itself stands below it, short and in quotes.
    $('name').textContent = isSetup ? `From your ${ai}` : 'Open it in Heal';
    const called = words(name).slice(0, 24).trim();
    $('says').textContent = isSetup ? (isWhole ? '' : 'The end of this link is missing. ') + 'Nothing is saved until you choose it in Heal.' : (called ? `“${called}”, ` : '') + (lines.length === 1 ? '1 exercise' : `${lines.length} exercises`) + (days ? `, ${words(days).split(/[ ,]+/).map(big).join(', ')}` : '') + (ai === 'AI' ? '' : `, from your ${ai}`);
    $('plan').replaceChildren(...lines.slice(0, 200).map(part => {
      const [exercise, sets] = part.split(','), row = document.createElement('li');
      row.textContent = isSetup ? wish(part) : `${words(exercise)}, ${much(words(sets || ''))}`;
      return row;
    }));
    $('open').querySelector('a').href = `heal://plan?ai=${raw}`;
  };
  addEventListener('hashchange', show);
  show();
})();
