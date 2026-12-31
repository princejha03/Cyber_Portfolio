/** Text that is ready to show. Blank values and "[NEEDS INPUT]" notes become ''. */
export const given = (value) => (!value || value.includes('NEEDS INPUT') ? '' : value);
