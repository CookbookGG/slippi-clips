export type IniSections = Record<string, string[] | Record<string, string | number | boolean>>

const formatValue = (value: string | number | boolean): string =>
  typeof value === 'boolean' ? (value ? 'True' : 'False') : String(value)

const sectionLines = (body: IniSections[string]): string[] =>
  Array.isArray(body) ? body : Object.entries(body).map(([key, value]) => `${key} = ${formatValue(value)}`)

export const stringifyIni = (sections: IniSections): string =>
  Object.entries(sections)
    .flatMap(([name, body]) => [`[${name}]`, ...sectionLines(body)])
    .join('\r\n')
    .concat('\r\n')
