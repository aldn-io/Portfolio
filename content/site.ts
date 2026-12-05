interface Site {
  /** Short handle shown in the header and the prompt line. */
  handle: string;
  name: string;
  tagline: string;
  /** Leave out to hide the email buttons. */
  email?: string;
  links: {
    github: string;
    linkedin?: string;
    /** A file in /public, e.g. "/resume.pdf". Leave out to hide the link. */
    resume?: string;
  };
  /** One line above the contact buttons. Leave out for none. */
  contactText?: string;
  builtWith: string;
}

/** Everything on the page outside the tree. */
export const site: Site = {
  handle: "aldn",
  name: "Antonin Laudon",
  tagline: "Developer based in Toulouse, France.",
  links: {
    github: "https://github.com/aldn-io",
  },
  builtWith: "Next.js",
};
