import { createTheme, MantineColorsTuple, Table } from '@mantine/core';

const darkblue: MantineColorsTuple = [
  '#e6eaef',
  '#b3c1ce',
  '#8098ad',
  '#4d6e8c',
  '#1a456b',
  '#00305b',
  '#002649',
  '#001d37',
  '#001324',
  '#000a12'
];

const theme = createTheme({
  cursorType: 'pointer',
  primaryColor: 'darkblue',
  colors: {
    darkblue,
  },
  headings: {
    sizes: {
      h1: { fontSize: '34px', lineHeight: '1.3' },
      h2: { fontSize: '26px', lineHeight: '1.35' },
      h3: { fontSize: '22px', lineHeight: '1.4' },
    },
  },
  components: {
    Table: Table.extend({
      defaultProps: {
        horizontalSpacing: 24,
        verticalSpacing: 10,
        borderColor: '#d0d5dd',
      },
    }),
  },
});

export default theme;
