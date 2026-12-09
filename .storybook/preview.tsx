import type { Preview } from "@storybook/nextjs";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { withThemeByClassName } from "@storybook/addon-themes";
import { createAppTheme } from "../src/theme";
import "../src/app/globals.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: { test: "todo" },
    nextjs: { appDirectory: true },
  },
  decorators: [
    withThemeByClassName({
      themes: { light: "", dark: "dark" },
      defaultTheme: "light",
    }),
    (Story, context) => (
      <ThemeProvider theme={createAppTheme(context.globals.theme === "dark" ? "dark" : "light")}>
        <CssBaseline />
        <div style={{ padding: 24 }}>
          <Story />
        </div>
      </ThemeProvider>
    ),
  ],
};

export default preview;
