// Route title (WCAG 2.4.2). Pages here are client components, so metadata lives in this layout.
// Child routes inherit the template; Next applies a template only one level down.
export const metadata = { title: { default: 'Log in or sign up', template: '%s · CitiSense' } };

export default function Layout({ children }) {
  return children;
}
