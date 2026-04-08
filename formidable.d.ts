declare module "formidable" {
  export interface File {
    filepath: string;
    mimetype?: string | null;
    originalFilename?: string | null;
  }

  export interface Part {
    mimetype?: string | null;
  }

  export type Fields = Record<string, string | string[] | undefined>;
  export type Files = Record<string, File | File[] | undefined>;

  export interface Options {
    uploadDir?: string;
    keepExtensions?: boolean;
    maxFiles?: number;
    maxFileSize?: number;
    filter?: (part: Part) => boolean;
  }

  export interface FormidableInstance {
    parse(request: unknown, callback: (error: Error | null, fields: Fields, files: Files) => void): void;
  }

  export default function formidable(options?: Options): FormidableInstance;
}
