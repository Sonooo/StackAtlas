# create-stackatlas

Zero-AI CLI for scaffolding StackAtlas starter boilerplates, installing add-on modules, running health/drift checks, and viewing tailored enhancement guides.

## Usage

```sh
# Interactive scaffold
npx create-stackatlas

# Scaffold directly
npx create-stackatlas my-api --stack minimal-api
npx create-stackatlas my-app --stack taskflow

# Explore stacks and add-ons
npx create-stackatlas list

# Enhance an existing StackAtlas project
npx create-stackatlas add structured-logging
npx create-stackatlas doctor
npx create-stackatlas guide
```

All downloads are verified against SHA-256 checksums published in `registry.json`.
Use `--registry <local-downloads-dir>` for offline use.
