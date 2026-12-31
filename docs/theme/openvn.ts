// TextMate grammar for the OpenVN snippets used throughout the script guide.
export const openvn = {
  name: 'openvn',
  scopeName: 'source.openvn',
  patterns: [
    { name: 'comment.line.semicolon', match: '(?<!\\\\);.*$' },
    { name: 'keyword.control', match: '^[a-zA-Z]+(?=:|;)' },
    { name: 'entity.name.function', match: '^[^:;\\s]+(?=:)' },
    { name: 'variable.other', match: '\\{[\\w\\p{Han}]+\\}' },
    { name: 'entity.other.attribute-name', match: '(?<=\\s)-[\\w]+' },
    { name: 'constant.numeric', match: '\\b\\d+(\\.\\d+)?\\b' },
    { name: 'keyword.operator', match: '->|[:|=]' },
  ],
}
