/** Text the owner has supplied. Missing values and "[NEEDS INPUT]" notes become ''. */
export const given = (value) => (!value || value.includes('NEEDS INPUT') ? '' : value);
