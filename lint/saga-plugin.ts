import type { ESTree, Plugin, Rule } from "@oxlint/plugins";

const screamingSnakePattern = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+$/;
const pascalCasePattern = /^[A-Z][A-Za-z0-9]*$/;
const typeParameterPattern = /^T(?:[A-Z0-9][A-Za-z0-9]*)?$/;
const directivePattern = /^\s*(?:eslint|oxlint)-|@ts-(?:ignore|expect-error|nocheck)/;
const legalPattern = /SPDX-License-Identifier|Copyright/;
const externalReferencePattern = /https?:\/\/\S+/;

const noComments: Rule = {
  create(context) {
    return {
      Program(program) {
        const exportStarts = program.body
          .filter((statement) => statement.type.startsWith("Export"))
          .map((statement) => statement.range[0]);
        for (const comment of context.sourceCode.getAllComments()) {
          const documentsExport =
            comment.type === "Block" &&
            comment.value.startsWith("*") &&
            exportStarts.some(
              (start) =>
                start >= comment.range[1] &&
                context.sourceCode.text.slice(comment.range[1], start).trim() === "",
            );
          const allowed =
            !directivePattern.test(comment.value) &&
            (documentsExport ||
              legalPattern.test(comment.value) ||
              externalReferencePattern.test(comment.value));
          if (!allowed) {
            context.report({
              loc: comment.loc,
              message:
                "Comments are banned. Make the code say it by renaming, extracting, or typing. Allowed: JSDoc on an export, a license header, or a link explaining an external constraint.",
            });
          }
        }
      },
    };
  },
};

function bindingNames(pattern: ESTree.Node): readonly ESTree.Node[] {
  if (pattern.type === "Identifier") {
    return [pattern];
  }
  if (pattern.type === "AssignmentPattern") {
    return bindingNames(pattern.left);
  }
  if (pattern.type === "RestElement") {
    return bindingNames(pattern.argument);
  }
  if (pattern.type === "ArrayPattern") {
    return pattern.elements.flatMap((element) => (element ? bindingNames(element) : []));
  }
  if (pattern.type === "ObjectPattern") {
    return pattern.properties.flatMap((property) => {
      if (property.type === "RestElement") {
        return bindingNames(property.argument);
      }
      return property.shorthand ? [] : bindingNames(property.value);
    });
  }
  return [];
}

const naming: Rule = {
  create(context) {
    function checkValueName(node: ESTree.Node): void {
      if (node.type !== "Identifier") {
        return;
      }
      if (screamingSnakePattern.test(node.name) || node.name.slice(1).includes("_")) {
        context.report({ node, message: `"${node.name}": use camelCase.` });
      }
    }

    function checkParameters(node: ESTree.Function | ESTree.ArrowFunctionExpression): void {
      for (const parameter of node.params) {
        const pattern = parameter.type === "TSParameterProperty" ? parameter.parameter : parameter;
        for (const name of bindingNames(pattern)) {
          checkValueName(name);
        }
      }
    }

    function checkTypeName(id: ESTree.Node | null): void {
      if (id?.type === "Identifier" && !pascalCasePattern.test(id.name)) {
        context.report({ node: id, message: `"${id.name}": use PascalCase for types.` });
      }
    }

    return {
      VariableDeclarator(node) {
        for (const name of bindingNames(node.id)) {
          checkValueName(name);
        }
      },
      FunctionDeclaration(node) {
        if (node.id) {
          checkValueName(node.id);
        }
        checkParameters(node);
      },
      FunctionExpression: checkParameters,
      ArrowFunctionExpression: checkParameters,
      ClassDeclaration(node) {
        checkTypeName(node.id);
      },
      TSInterfaceDeclaration(node) {
        checkTypeName(node.id);
      },
      TSTypeAliasDeclaration(node) {
        checkTypeName(node.id);
      },
      TSTypeParameter(node) {
        if (node.parent.type === "TSMappedType" || node.parent.type === "TSInferType") {
          return;
        }
        if (!typeParameterPattern.test(node.name.name)) {
          context.report({
            node,
            message: `"${node.name.name}": prefix type parameters with T, as in TKey.`,
          });
        }
      },
    };
  },
};

const topLevelReturnType: Rule = {
  create(context) {
    function check(statement: ESTree.Node): void {
      if (statement.type === "ExportNamedDeclaration" && statement.declaration) {
        check(statement.declaration);
      } else if (statement.type === "FunctionDeclaration" && !statement.returnType) {
        context.report({ node: statement, message: "Declare the return type." });
      } else if (statement.type === "VariableDeclaration") {
        for (const { id, init } of statement.declarations) {
          if (
            (init?.type === "ArrowFunctionExpression" || init?.type === "FunctionExpression") &&
            !init.returnType &&
            !("typeAnnotation" in id && id.typeAnnotation)
          ) {
            context.report({ node: init, message: "Declare the return type." });
          }
        }
      }
    }
    return {
      Program(program) {
        program.body.forEach(check);
      },
    };
  },
};

const readonlyProperties: Rule = {
  create(context) {
    return {
      TSPropertySignature(node) {
        if (!node.readonly) {
          context.report({ node, message: "Mark the property readonly." });
        }
      },
    };
  },
};

const interfaceOverIntersection: Rule = {
  create(context) {
    return {
      TSTypeAliasDeclaration(node) {
        const type = node.typeAnnotation;
        if (
          type.type === "TSIntersectionType" &&
          type.types.every(
            (member) => member.type === "TSTypeReference" || member.type === "TSTypeLiteral",
          )
        ) {
          context.report({ node, message: "Use `interface ... extends` to combine object types." });
        }
      },
    };
  },
};

const testFilePattern = /\.test\.tsx?$/;
const testsFolderPattern = /(?:^|\/)tests\//;

const testLocation: Rule = {
  create(context) {
    return {
      Program(program) {
        const filename = context.filename.replaceAll("\\", "/");
        if (testFilePattern.test(filename) && !testsFolderPattern.test(filename)) {
          context.report({
            node: program,
            message:
              "Put test files in the package's tests/ folder, such as apps/web/tests/cancel.test.ts.",
          });
        }
      },
    };
  },
};

const slopCharPattern =
  /[\u00B7\u2022\u2023\u25E6\u25AA\u25AB\u25CF\u2190-\u2195\u21D0-\u21D4\u2794\u279C\u25B8\u25BE\u2026\u2013\u2014\u2018\u2019\u201C\u201D\u2728\u2705\u274C\u26A0\u26A1\u21BB\u2757\u2753\u{1F680}\u{1F4A1}\u{1F525}\u{1F389}\u{1F3AF}\u{1F4CC}\u{1F9E0}\u{1F44B}\u{1F44D}\u{1F31F}]/gu;

const noSlopChars: Rule = {
  create(context) {
    if (context.filename.endsWith(".d.ts")) {
      return {};
    }
    return {
      Program() {
        const lines = context.sourceCode.text.split("\n");
        for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
          const line = lines[lineIndex];
          if (!line) continue;
          slopCharPattern.lastIndex = 0;
          let match = slopCharPattern.exec(line);
          while (match !== null) {
            const ch = match[0];
            const code = ch.codePointAt(0)?.toString(16).toUpperCase().padStart(4, "0") ?? "";
            context.report({
              loc: {
                start: { line: lineIndex + 1, column: match.index },
                end: { line: lineIndex + 1, column: match.index + ch.length },
              },
              message: `Disallowed character "${ch}" (U+${code}). Use plain ASCII punctuation, words, or an icon component instead.`,
            });
            match = slopCharPattern.exec(line);
          }
        }
      },
    };
  },
};

const plugin: Plugin = {
  meta: { name: "saga" },
  rules: {
    "no-comments": noComments,
    naming,
    "top-level-return-type": topLevelReturnType,
    "readonly-properties": readonlyProperties,
    "interface-over-intersection": interfaceOverIntersection,
    "no-slop-chars": noSlopChars,
    "test-location": testLocation,
  },
};

export default plugin;
