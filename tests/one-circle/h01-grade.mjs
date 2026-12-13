export const classify=grade=>grade?.trim().replaceAll('*','').match(/^(yes|no)\b/i)?.[1].toLowerCase()
