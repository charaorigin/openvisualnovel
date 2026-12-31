var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/angular-expressions/lib/parse.js
var require_parse = __commonJS({
  "node_modules/angular-expressions/lib/parse.js"(exports) {
    "use strict";
    var alwaysDeniedIdentifiers = [
      " ",
      "&",
      "'",
      "(",
      ")",
      "*",
      "+",
      ",",
      "-",
      ".",
      "`",
      "\n",
      "\r",
      "\\",
      "\u2028",
      "\u2029",
      "/",
      ":",
      ";",
      "<",
      "=",
      "?",
      "[",
      "]",
      "{",
      "|",
      "}",
      '"'
    ];
    var MAX_STRING_LENGTH = 5242880;
    var window = { document: {} };
    var nativeHasOwn = Object.prototype.hasOwnProperty;
    var nativeCall = Function.prototype.call;
    var nativeApply = Function.prototype.apply;
    var hasOwn = nativeCall.bind(nativeCall, nativeHasOwn);
    var $call = Function.prototype.call.bind(Function.prototype.call);
    var $apply = nativeCall.bind(nativeCall, nativeApply);
    var lowercase = function(string2) {
      return isString(string2) ? string2.toLowerCase() : string2;
    };
    var isArray = Array.isArray;
    var manualLowercase = function(s) {
      return isString(s) ? s.replace(/[A-Z]/g, function(ch) {
        return String.fromCharCode(ch.charCodeAt(0) | 32);
      }) : s;
    };
    if ("I".toLowerCase() !== "i") {
      lowercase = manualLowercase;
    }
    function runWithFunctionConstructorProtection(fn) {
      var originalFunctionConstructorDescriptor = Object.getOwnPropertyDescriptor(
        Function.prototype,
        "constructor"
      );
      if (originalFunctionConstructorDescriptor) {
        delete Function.prototype.constructor;
      }
      try {
        return fn();
      } finally {
        if (originalFunctionConstructorDescriptor) {
          Object.defineProperty(
            Function.prototype,
            "constructor",
            originalFunctionConstructorDescriptor
          );
        }
      }
    }
    var jqLite;
    var toString = Object.prototype.toString;
    var getPrototypeOf = Object.getPrototypeOf;
    var ngMinErr = minErr("ng");
    function isArrayLike(obj) {
      if (obj == null || isWindow(obj)) {
        return false;
      }
      if (isArray(obj) || isString(obj) || jqLite && obj instanceof jqLite) {
        return true;
      }
      var length = "length" in Object(obj) && obj.length;
      return isNumber(length) && (length >= 0 && (length - 1 in obj || obj instanceof Array) || typeof obj.item === "function");
    }
    function forEach(obj, iterator) {
      var key, length;
      if (obj) {
        if (isArray(obj) || isArrayLike(obj)) {
          for (key = 0, length = obj.length; key < length; key++) {
            if (key in obj) {
              $call(iterator, /* @__PURE__ */ Object.create(null), obj[key], key, obj);
            }
          }
        } else {
          for (key in obj) {
            if (hasOwn(obj, key)) {
              $call(iterator, /* @__PURE__ */ Object.create(null), obj[key], key, obj);
            }
          }
        }
      }
      return obj;
    }
    function setHashKey(obj, h) {
      if (h) {
        obj.$$hashKey = h;
      } else {
        delete obj.$$hashKey;
      }
    }
    function noop() {
    }
    function isUndefined(value) {
      return typeof value === "undefined";
    }
    function isDefined(value) {
      return typeof value !== "undefined";
    }
    function isObject(value) {
      return value !== null && typeof value === "object";
    }
    function isString(value) {
      return typeof value === "string";
    }
    function isNumber(value) {
      return typeof value === "number";
    }
    function isFunction(value) {
      return typeof value === "function";
    }
    function isWindow(obj) {
      return obj && obj.window === obj;
    }
    function isScope(obj) {
      return obj && obj.$evalAsync && obj.$watch;
    }
    var TYPED_ARRAY_REGEXP = /^\[object (?:Uint8|Uint8Clamped|Uint16|Uint32|Int8|Int16|Int32|Float32|Float64)Array\]$/;
    function isTypedArray(value) {
      return value && isNumber(value.length) && TYPED_ARRAY_REGEXP.test($call(toString, value));
    }
    function isArrayBuffer(obj) {
      return $call(toString, obj) === "[object ArrayBuffer]";
    }
    function copy2(source, destination) {
      var stackSource = [];
      var stackDest = [];
      if (destination) {
        if (isTypedArray(destination) || isArrayBuffer(destination)) {
          throw ngMinErr(
            "cpta",
            "Can't copy! TypedArray destination cannot be mutated."
          );
        }
        if (source === destination) {
          throw ngMinErr(
            "cpi",
            "Can't copy! Source and destination are identical."
          );
        }
        if (isArray(destination)) {
          destination.length = 0;
        } else {
          forEach(destination, function(value, key) {
            if (key !== "$$hashKey") {
              delete destination[key];
            }
          });
        }
        stackSource.push(source);
        stackDest.push(destination);
        return copyRecurse(source, destination);
      }
      return copyElement(source);
      function copyRecurse(source2, destination2) {
        var h = destination2.$$hashKey;
        var key;
        if (isArray(source2)) {
          for (var i = 0, ii = source2.length; i < ii; i++) {
            destination2.push(copyElement(source2[i]));
          }
        } else {
          for (key in source2) {
            if (hasOwn(source2, key)) {
              destination2[key] = copyElement(source2[key]);
            }
          }
        }
        setHashKey(destination2, h);
        return destination2;
      }
      function copyElement(source2) {
        if (!isObject(source2)) {
          return source2;
        }
        var index = stackSource.indexOf(source2);
        if (index !== -1) {
          return stackDest[index];
        }
        if (isWindow(source2) || isScope(source2)) {
          throw ngMinErr(
            "cpws",
            "Can't copy! Making copies of Window or Scope instances is not supported."
          );
        }
        var needsRecurse = false;
        var destination2 = copyType(source2);
        if (destination2 === void 0) {
          destination2 = isArray(source2) ? [] : Object.create(getPrototypeOf(source2));
          needsRecurse = true;
        }
        stackSource.push(source2);
        stackDest.push(destination2);
        return needsRecurse ? copyRecurse(source2, destination2) : destination2;
      }
      function copyType(source2) {
        switch ($call(toString, source2)) {
          case "[object Int8Array]":
          case "[object Int16Array]":
          case "[object Int32Array]":
          case "[object Float32Array]":
          case "[object Float64Array]":
          case "[object Uint8Array]":
          case "[object Uint8ClampedArray]":
          case "[object Uint16Array]":
          case "[object Uint32Array]":
            return new source2.constructor(
              copyElement(source2.buffer),
              source2.byteOffset,
              source2.length
            );
          case "[object ArrayBuffer]":
            if (!source2.slice) {
              var copied = new ArrayBuffer(source2.byteLength);
              new Uint8Array(copied).set(new Uint8Array(source2));
              return copied;
            }
            return source2.slice(0);
          case "[object Boolean]":
          case "[object Number]":
          case "[object String]":
          case "[object Date]":
            return new source2.constructor(source2.valueOf());
          case "[object RegExp]":
            var re = new RegExp(
              source2.source,
              source2.toString().match(/[^\/]*$/)[0]
            );
            re.lastIndex = source2.lastIndex;
            return re;
          case "[object Blob]":
            return new source2.constructor([source2], { type: source2.type });
        }
        if (isFunction(source2.cloneNode)) {
          return source2.cloneNode(true);
        }
      }
    }
    function toJsonReplacer(key, value) {
      var val = value;
      if (typeof key === "string" && key.charAt(0) === "$" && key.charAt(1) === "$") {
        val = void 0;
      } else if (isWindow(value)) {
        val = "$WINDOW";
      } else if (value && window.document === value) {
        val = "$DOCUMENT";
      } else if (isScope(value)) {
        val = "$SCOPE";
      }
      return val;
    }
    function createMap() {
      return /* @__PURE__ */ Object.create(null);
    }
    function serializeObject(obj) {
      var seen = [];
      return JSON.stringify(obj, function(key, val) {
        val = toJsonReplacer(key, val);
        if (isObject(val)) {
          if (seen.indexOf(val) >= 0) {
            return "...";
          }
          seen.push(val);
        }
        return val;
      });
    }
    function toDebugString(obj) {
      if (typeof obj === "function") {
        return obj.toString().replace(/ \{[\s\S]*$/, "");
      } else if (isUndefined(obj)) {
        return "undefined";
      } else if (typeof obj !== "string") {
        return serializeObject(obj);
      }
      return obj;
    }
    function minErr(module2, ErrorConstructor) {
      ErrorConstructor = ErrorConstructor || Error;
      return function() {
        var SKIP_INDEXES = 2;
        var templateArgs = arguments, code = templateArgs[0], message = "[" + (module2 ? module2 + ":" : "") + code + "] ", template = templateArgs[1], paramPrefix, i;
        message += template.replace(/\{\d+\}/g, function(match) {
          var index = +match.slice(1, -1), shiftedIndex = index + SKIP_INDEXES;
          if (shiftedIndex < templateArgs.length) {
            return toDebugString(templateArgs[shiftedIndex]);
          }
          return match;
        });
        message += '\nhttp://errors.angularjs.org/"NG_VERSION_FULL"/' + (module2 ? module2 + "/" : "") + code;
        for (i = SKIP_INDEXES, paramPrefix = "?"; i < templateArgs.length; i++, paramPrefix = "&") {
          message += paramPrefix + "p" + (i - SKIP_INDEXES) + "=" + encodeURIComponent(toDebugString(templateArgs[i]));
        }
        return new ErrorConstructor(message);
      };
    }
    var $parseMinErr = minErr("$parse");
    function getStringValue(name) {
      return name + "";
    }
    var OPERATORS = createMap();
    forEach(
      "+ - * / % === !== == != < > <= >= && || ?? ! = | ?".split(" "),
      function(operator) {
        OPERATORS[operator] = true;
      }
    );
    var ESCAPE = {
      n: "\n",
      f: "\f",
      r: "\r",
      t: "	",
      v: "\v",
      "'": "'",
      '"': '"'
    };
    function Lexer(options) {
      this.options = options || {};
    }
    Lexer.prototype = {
      constructor: Lexer,
      lex: function(text) {
        this.text = text;
        this.index = 0;
        this.tokens = [];
        while (this.index < this.text.length) {
          var ch = this.text.charAt(this.index);
          if (ch === '"' || ch === "'" || ch === "`") {
            this.readString(ch);
          } else if (this.isNumber(ch) || ch === "." && this.isNumber(this.peek())) {
            this.readNumber();
          } else if (this.isIdentifierStart(this.peekMultichar())) {
            this.readIdent();
          } else if (this.is(ch, "(){}[].,;:")) {
            this.tokens.push({ index: this.index, text: ch });
            this.index++;
          } else if (this.isWhitespace(ch)) {
            this.index++;
          } else {
            var ch2 = ch + this.peek();
            var ch3 = ch2 + this.peek(2);
            var op1 = OPERATORS[ch];
            var op2 = OPERATORS[ch2];
            var op3 = OPERATORS[ch3];
            if (op1 || op2 || op3) {
              var token = op3 ? ch3 : op2 ? ch2 : ch;
              this.tokens.push({ index: this.index, text: token, operator: true });
              this.index += token.length;
            } else {
              this.throwError(
                "Unexpected next character ",
                this.index,
                this.index + 1
              );
            }
          }
        }
        return this.tokens;
      },
      is: function(ch, chars) {
        return chars.indexOf(ch) !== -1;
      },
      peek: function(i) {
        var num = i || 1;
        return this.index + num < this.text.length ? this.text.charAt(this.index + num) : false;
      },
      isNumber: function(ch) {
        return ch >= "0" && ch <= "9" && typeof ch === "string";
      },
      isWhitespace: function(ch) {
        return ch === " " || ch === "\r" || ch === "	" || ch === "\n" || ch === "\v" || ch === "\xA0";
      },
      isIdentifierStart: function(ch) {
        if (!this.options.isIdentifierStart) {
          return this.isValidIdentifierStart(ch);
        }
        if (!this.options.isIdentifierStart(ch, this.codePointAt(ch))) {
          return false;
        }
        if (alwaysDeniedIdentifiers.indexOf(ch) !== -1) {
          throw new Error(
            "Character " + ch + " should never be part of an identifier"
          );
        }
        return true;
      },
      isValidIdentifierStart: function(ch) {
        return ch >= "a" && ch <= "z" || ch >= "A" && ch <= "Z" || ch === "_" || ch === "$";
      },
      isIdentifierContinue: function(ch) {
        if (!this.options.isIdentifierContinue) {
          return this.isValidIdentifierContinue(ch);
        }
        if (!this.options.isIdentifierContinue(ch, this.codePointAt(ch))) {
          return false;
        }
        if (alwaysDeniedIdentifiers.indexOf(ch) !== -1) {
          throw new Error(
            "Character " + ch + " should never be part of an identifier"
          );
        }
        return true;
      },
      isValidIdentifierContinue: function(ch, cp) {
        return this.isValidIdentifierStart(ch, cp) || this.isNumber(ch);
      },
      codePointAt: function(ch) {
        if (ch.length === 1) {
          return ch.charCodeAt(0);
        }
        return (ch.charCodeAt(0) << 10) + ch.charCodeAt(1) - 56613888;
      },
      peekMultichar: function() {
        var ch = this.text.charAt(this.index);
        var peek = this.peek();
        if (!peek) {
          return ch;
        }
        var cp1 = ch.charCodeAt(0);
        var cp2 = peek.charCodeAt(0);
        if (cp1 >= 55296 && cp1 <= 56319 && cp2 >= 56320 && cp2 <= 57343) {
          return ch + peek;
        }
        return ch;
      },
      isExpOperator: function(ch) {
        return ch === "-" || ch === "+" || this.isNumber(ch);
      },
      throwError: function(error, start, end) {
        end = end || this.index;
        var colStr = isDefined(start) ? "s " + start + "-" + this.index + " [" + this.text.substring(start, end) + "]" : " " + end;
        throw $parseMinErr(
          "lexerr",
          "Lexer Error: {0} at column{1} in expression [{2}].",
          error,
          colStr,
          this.text
        );
      },
      readNumber: function() {
        var number = "";
        var start = this.index;
        while (this.index < this.text.length) {
          var ch = lowercase(this.text.charAt(this.index));
          if (ch === "." || this.isNumber(ch)) {
            number += ch;
          } else {
            var peekCh = this.peek();
            if (ch === "e" && this.isExpOperator(peekCh)) {
              number += ch;
            } else if (this.isExpOperator(ch) && peekCh && this.isNumber(peekCh) && number.charAt(number.length - 1) === "e") {
              number += ch;
            } else if (this.isExpOperator(ch) && (!peekCh || !this.isNumber(peekCh)) && number.charAt(number.length - 1) === "e") {
              this.throwError("Invalid exponent");
            } else {
              break;
            }
          }
          this.index++;
        }
        this.tokens.push({
          index: start,
          text: number,
          constant: true,
          value: Number(number)
        });
      },
      readIdent: function() {
        var start = this.index;
        this.index += this.peekMultichar().length;
        while (this.index < this.text.length) {
          var ch = this.peekMultichar();
          if (!this.isIdentifierContinue(ch)) {
            break;
          }
          this.index += ch.length;
        }
        this.tokens.push({
          index: start,
          text: this.text.slice(start, this.index),
          identifier: true
        });
      },
      readString: function(quote) {
        var start = this.index;
        this.index++;
        var string2 = "";
        var rawString = quote;
        var isTemplateLiteral = quote === "`";
        var escape = false;
        while (this.index < this.text.length) {
          var ch = this.text.charAt(this.index);
          if (isTemplateLiteral && !escape && ch === "$" && this.text.charAt(this.index + 1) === "{") {
            this.tokens.push({
              index: start,
              text: rawString,
              constant: true,
              value: string2
            });
            this.index += 2;
            var exprStart = this.index;
            var depth = 1;
            while (this.index < this.text.length && depth > 0) {
              var c = this.text.charAt(this.index);
              if (c === "{") {
                depth++;
              } else if (c === "}") {
                depth--;
                if (depth === 0) {
                  break;
                }
              }
              this.index++;
            }
            if (depth !== 0) {
              this.throwError("Unterminated template expression", exprStart);
            }
            var exprText = this.text.substring(exprStart, this.index);
            try {
              var innerAst = new AST(new Lexer(this.options), this.options);
              innerAst.ast(exprText);
            } catch (e) {
              this.throwError(
                "Invalid expression in template literal '" + exprText + "': " + e.message,
                exprStart
              );
            }
            var innerTokens = new Lexer(this.options).lex(exprText);
            this.tokens.push({ index: exprStart, text: "+", operator: true });
            for (var i = 0, len = innerTokens.length; i < len; i++) {
              this.tokens.push(innerTokens[i]);
            }
            this.tokens.push({ index: this.index, text: "+", operator: true });
            this.index++;
            string2 = "";
            rawString = "`";
            start = this.index;
            continue;
          }
          rawString += ch;
          if (escape) {
            if (ch === "u") {
              var hex = this.text.substring(this.index + 1, this.index + 5);
              if (!hex.match(/[\da-f]{4}/i)) {
                this.throwError("Invalid unicode escape [\\u" + hex + "]");
              }
              this.index += 4;
              string2 += String.fromCharCode(parseInt(hex, 16));
            } else {
              var rep = ESCAPE[ch];
              string2 = string2 + (rep || ch);
            }
            escape = false;
          } else if (ch === "\\") {
            escape = true;
          } else if (ch === quote) {
            this.index++;
            this.tokens.push({
              index: start,
              text: rawString,
              constant: true,
              value: string2
            });
            return;
          } else {
            string2 += ch;
          }
          this.index++;
        }
        this.throwError("Unterminated quote", start);
      }
    };
    var existingSyntaxes = [
      "Program",
      "ExpressionStatement",
      "AssignmentExpression",
      "ConditionalExpression",
      "LogicalExpression",
      "BinaryExpression",
      "UnaryExpression",
      "CallExpression",
      "MemberExpression",
      "Identifier",
      "Literal",
      "ArrayExpression",
      "Property",
      "ObjectExpression",
      "ThisExpression",
      "LocalsExpression",
      "NGValueParameter",
      "FilterExpression"
    ];
    function AST(lexer, options) {
      this.lexer = lexer;
      this.options = options;
      if (!this.options.disabledSyntaxes) {
        this.options.disabledSyntaxes = [];
      }
      for (var i = 0, len = this.options.disabledSyntaxes.length; i < len; i++) {
        var syntax = this.options.disabledSyntaxes[i];
        if (existingSyntaxes.indexOf(syntax) === -1) {
          throw new Error(
            'Invalid syntax in disabledSyntaxes: "' + syntax + '"\nExpected one of: [' + existingSyntaxes.map(function(s) {
              return '"' + s + '"';
            }).join(", ") + "]"
          );
        }
      }
    }
    AST.Program = "Program";
    AST.ExpressionStatement = "ExpressionStatement";
    AST.AssignmentExpression = "AssignmentExpression";
    AST.ConditionalExpression = "ConditionalExpression";
    AST.LogicalExpression = "LogicalExpression";
    AST.BinaryExpression = "BinaryExpression";
    AST.UnaryExpression = "UnaryExpression";
    AST.CallExpression = "CallExpression";
    AST.FilterExpression = "FilterExpression";
    AST.MemberExpression = "MemberExpression";
    AST.Identifier = "Identifier";
    AST.Literal = "Literal";
    AST.ArrayExpression = "ArrayExpression";
    AST.Property = "Property";
    AST.ObjectExpression = "ObjectExpression";
    AST.ThisExpression = "ThisExpression";
    AST.LocalsExpression = "LocalsExpression";
    AST.NGValueParameter = "NGValueParameter";
    AST.prototype = {
      ast: function(text) {
        this.text = text;
        this.tokens = this.lexer.lex(text);
        var value = this.program();
        if (this.tokens.length !== 0) {
          this.throwError("is an unexpected token", this.tokens[0]);
        }
        return value;
      },
      program: function() {
        var body = [];
        while (true) {
          if (this.tokens.length > 0 && !this.peek("}", ")", ";", "]")) {
            body.push(this.expressionStatement());
          }
          if (!this.expect(";")) {
            return this.guardSyntax({ type: AST.Program, body });
          }
        }
      },
      guardSyntax: function(suggestion) {
        var syntax = suggestion.type;
        for (var i = 0, len = this.options.disabledSyntaxes.length; i < len; i++) {
          var disabledSyntax = this.options.disabledSyntaxes[i];
          if (disabledSyntax === syntax) {
            throw new Error(
              '"' + disabledSyntax + '" is blocked by disabledSyntaxes'
            );
          }
        }
        return suggestion;
      },
      expressionStatement: function() {
        return this.guardSyntax({
          type: AST.ExpressionStatement,
          expression: this.filterChain()
        });
      },
      filterChain: function() {
        var left = this.expression();
        while (this.expect("|")) {
          left = this.filter(left);
        }
        return left;
      },
      expression: function() {
        return this.assignment();
      },
      assignment: function() {
        var result = this.ternary();
        if (this.expect("=")) {
          if (!isAssignable(result)) {
            throw $parseMinErr("lval", "Trying to assign a value to a non l-value");
          }
          result = this.guardSyntax({
            type: AST.AssignmentExpression,
            left: result,
            right: this.assignment(),
            operator: "="
          });
        }
        return result;
      },
      ternary: function() {
        var test = this.nullishCoalescing();
        var alternate;
        var consequent;
        if (this.expect("?")) {
          alternate = this.expression();
          if (this.consume(":")) {
            consequent = this.expression();
            return this.guardSyntax({
              type: AST.ConditionalExpression,
              test,
              alternate,
              consequent
            });
          }
        }
        return test;
      },
      nullishCoalescing: function() {
        var left = this.logicalOR();
        while (this.expect("??")) {
          left = this.guardSyntax({
            type: AST.LogicalExpression,
            operator: "??",
            left,
            right: this.logicalOR()
          });
        }
        return left;
      },
      logicalOR: function() {
        var left = this.logicalAND();
        while (this.expect("||")) {
          left = this.guardSyntax({
            type: AST.LogicalExpression,
            operator: "||",
            left,
            right: this.logicalAND()
          });
        }
        return left;
      },
      logicalAND: function() {
        var left = this.equality();
        while (this.expect("&&")) {
          left = this.guardSyntax({
            type: AST.LogicalExpression,
            operator: "&&",
            left,
            right: this.equality()
          });
        }
        return left;
      },
      equality: function() {
        var left = this.relational();
        var token;
        while (token = this.expect("==", "!=", "===", "!==")) {
          left = this.guardSyntax({
            type: AST.BinaryExpression,
            operator: token.text,
            left,
            right: this.relational()
          });
        }
        return left;
      },
      relational: function() {
        var left = this.additive();
        var token;
        while (token = this.expect("<", ">", "<=", ">=")) {
          left = this.guardSyntax({
            type: AST.BinaryExpression,
            operator: token.text,
            left,
            right: this.additive()
          });
        }
        return left;
      },
      additive: function() {
        var left = this.multiplicative();
        var token;
        while (token = this.expect("+", "-")) {
          left = this.guardSyntax({
            type: AST.BinaryExpression,
            operator: token.text,
            left,
            right: this.multiplicative()
          });
        }
        return left;
      },
      multiplicative: function() {
        var left = this.unary();
        var token;
        while (token = this.expect("*", "/", "%")) {
          left = this.guardSyntax({
            type: AST.BinaryExpression,
            operator: token.text,
            left,
            right: this.unary()
          });
        }
        return left;
      },
      unary: function() {
        var token;
        if (token = this.expect("+", "-", "!")) {
          return this.guardSyntax({
            type: AST.UnaryExpression,
            operator: token.text,
            prefix: true,
            argument: this.unary()
          });
        }
        return this.primary();
      },
      primary: function() {
        var primary;
        if (this.expect("(")) {
          primary = this.guardSyntax(this.filterChain());
          this.consume(")");
        } else if (this.expect("[")) {
          primary = this.guardSyntax(this.arrayDeclaration());
        } else if (this.expect("{")) {
          primary = this.guardSyntax(this.object());
        } else if (hasOwn(this.selfReferential, this.peek().text)) {
          primary = this.guardSyntax(
            copy2(this.selfReferential[this.consume().text])
          );
        } else if (hasOwn(this.options.literals, this.peek().text)) {
          primary = this.guardSyntax({
            type: AST.Literal,
            value: this.options.literals[this.consume().text]
          });
        } else if (this.peek().identifier) {
          primary = this.guardSyntax(this.identifier());
        } else if (this.peek().constant) {
          primary = this.guardSyntax(this.constant());
        } else {
          this.throwError("not a primary expression", this.peek());
        }
        var next;
        while (next = this.expect("(", "[", ".")) {
          if (next.text === "(") {
            primary = this.guardSyntax({
              type: AST.CallExpression,
              callee: primary,
              arguments: this.parseArguments()
            });
            this.consume(")");
          } else if (next.text === "[") {
            primary = this.guardSyntax({
              type: AST.MemberExpression,
              object: primary,
              property: this.expression(),
              computed: true
            });
            this.consume("]");
          } else if (next.text === ".") {
            primary = this.guardSyntax({
              type: AST.MemberExpression,
              object: primary,
              property: this.identifier(),
              computed: false
            });
          } else {
            this.throwError("IMPOSSIBLE");
          }
        }
        return primary;
      },
      filter: function(baseExpression) {
        var args = [baseExpression];
        var result = this.guardSyntax({
          type: AST.FilterExpression,
          callee: this.identifier(),
          arguments: args,
          filter: true
        });
        while (this.expect(":")) {
          args.push(this.expression());
        }
        return result;
      },
      parseArguments: function() {
        var args = [];
        if (this.peekToken().text !== ")") {
          do {
            args.push(this.filterChain());
          } while (this.expect(","));
        }
        return args;
      },
      identifier: function() {
        var token = this.consume();
        if (!token.identifier) {
          this.throwError("is not a valid identifier", token);
        }
        return this.guardSyntax({ type: AST.Identifier, name: token.text });
      },
      constant: function() {
        return this.guardSyntax({ type: AST.Literal, value: this.consume().value });
      },
      arrayDeclaration: function() {
        var elements = [];
        if (this.peekToken().text !== "]") {
          do {
            if (this.peek("]")) {
              break;
            }
            elements.push(this.expression());
          } while (this.expect(","));
        }
        this.consume("]");
        return this.guardSyntax({ type: AST.ArrayExpression, elements });
      },
      object: function() {
        var properties = [], property;
        if (this.peekToken().text !== "}") {
          do {
            if (this.peek("}")) {
              break;
            }
            property = this.guardSyntax({ type: AST.Property, kind: "init" });
            if (this.peek().constant) {
              property.key = this.constant();
              property.computed = false;
              this.consume(":");
              property.value = this.expression();
            } else if (this.peek().identifier) {
              property.key = this.identifier();
              property.computed = false;
              if (this.peek(":")) {
                this.consume(":");
                property.value = this.expression();
              } else {
                property.value = property.key;
              }
            } else if (this.peek("[")) {
              this.consume("[");
              property.key = this.expression();
              this.consume("]");
              property.computed = true;
              this.consume(":");
              property.value = this.expression();
            } else {
              this.throwError("invalid key", this.peek());
            }
            properties.push(property);
          } while (this.expect(","));
        }
        this.consume("}");
        return this.guardSyntax({
          type: AST.ObjectExpression,
          properties
        });
      },
      throwError: function(msg, token) {
        throw $parseMinErr(
          "syntax",
          "Syntax Error: Token '{0}' {1} at column {2} of the expression [{3}] starting at [{4}].",
          token.text,
          msg,
          token.index + 1,
          this.text,
          this.text.substring(token.index)
        );
      },
      consume: function(e1) {
        if (this.tokens.length === 0) {
          throw $parseMinErr(
            "ueoe",
            "Unexpected end of expression: {0}",
            this.text
          );
        }
        var token = this.expect(e1);
        if (!token) {
          this.throwError("is unexpected, expecting [" + e1 + "]", this.peek());
        }
        return token;
      },
      peekToken: function() {
        if (this.tokens.length === 0) {
          throw $parseMinErr(
            "ueoe",
            "Unexpected end of expression: {0}",
            this.text
          );
        }
        return this.tokens[0];
      },
      peek: function(e1, e2, e3, e4) {
        return this.peekAhead(0, e1, e2, e3, e4);
      },
      peekAhead: function(i, e1, e2, e3, e4) {
        if (this.tokens.length > i) {
          var token = this.tokens[i];
          var t = token.text;
          if (t === e1 || t === e2 || t === e3 || t === e4 || !e1 && !e2 && !e3 && !e4) {
            return token;
          }
        }
        return false;
      },
      expect: function(e1, e2, e3, e4) {
        var token = this.peek(e1, e2, e3, e4);
        if (token) {
          this.tokens.shift();
          return token;
        }
        return false;
      }
    };
    function ifDefined(v, d) {
      return typeof v !== "undefined" ? v : d;
    }
    function plusFn(l, r) {
      if (typeof l === "string" && l.length > MAX_STRING_LENGTH || typeof r === "string" && r.length > MAX_STRING_LENGTH) {
        throw new Error("Max string length exceeded");
      }
      if (l == null) {
        return r;
      }
      if (r == null) {
        return l;
      }
      var result = l + r;
      if (result.length > MAX_STRING_LENGTH) {
        throw new Error("Max string length exceeded");
      }
      return result;
    }
    function minusFn(l, r) {
      if (l == null || r == null) {
        return void 0;
      }
      return l - r;
    }
    function timesFn(l, r) {
      if (l == null || r == null) {
        return void 0;
      }
      return l * r;
    }
    function divideFn(l, r) {
      if (l == null || r == null) {
        return void 0;
      }
      return l / r;
    }
    function moduloFn(l, r) {
      if (l == null || r == null) {
        return void 0;
      }
      return l % r;
    }
    function findUndefinedFilters(ast, $filter) {
      switch (ast.type) {
        case AST.Program:
          forEach(ast.body, function(expr) {
            findUndefinedFilters(expr.expression, $filter);
          });
          break;
        case AST.UnaryExpression:
          findUndefinedFilters(ast.argument, $filter);
          break;
        case AST.AssignmentExpression:
        case AST.BinaryExpression:
        case AST.LogicalExpression:
          findUndefinedFilters(ast.left, $filter);
          findUndefinedFilters(ast.right, $filter);
          break;
        case AST.ConditionalExpression:
          findUndefinedFilters(ast.test, $filter);
          findUndefinedFilters(ast.alternate, $filter);
          findUndefinedFilters(ast.consequent, $filter);
          break;
        case AST.MemberExpression:
          findUndefinedFilters(ast.object, $filter);
          if (ast.computed) {
            findUndefinedFilters(ast.property, $filter);
          }
          break;
        case AST.FilterExpression:
        case AST.CallExpression:
          if (ast.type === AST.FilterExpression) {
            var fn = $filter(ast.callee.name);
            if (!fn) {
              throw new Error("Filter '" + ast.callee.name + "' is not defined");
            }
          }
          findUndefinedFilters(ast.callee, $filter);
          forEach(ast.arguments, function(expr) {
            findUndefinedFilters(expr, $filter);
          });
          break;
        case AST.ArrayExpression:
          forEach(ast.elements, function(expr) {
            findUndefinedFilters(expr, $filter);
          });
          break;
        case AST.ObjectExpression:
          forEach(ast.properties, function(expr) {
            findUndefinedFilters(expr.key, $filter);
            findUndefinedFilters(expr.value, $filter);
          });
          break;
        case AST.Identifier:
        case AST.Literal:
        case AST.ThisExpression:
        case AST.LocalsExpression:
          break;
      }
    }
    function isAssignable(ast) {
      return ast.type === AST.Identifier || ast.type === AST.MemberExpression;
    }
    function assignableAST(ast, astBuilder) {
      if (ast.body.length === 1 && isAssignable(ast.body[0].expression)) {
        return astBuilder.guardSyntax({
          type: AST.AssignmentExpression,
          left: ast.body[0].expression,
          right: astBuilder.guardSyntax({ type: AST.NGValueParameter }),
          operator: "="
        });
      }
    }
    function ASTCompiler(astBuilder, $filter) {
      this.astBuilder = astBuilder;
      this.$filter = $filter;
    }
    ASTCompiler.prototype = {
      compile: function(expression) {
        var self = this;
        var ast = this.astBuilder.ast(expression);
        this.state = {
          nextId: 0,
          filters: /* @__PURE__ */ Object.create(null),
          fn: { vars: [], body: [], own: {} },
          assign: { vars: [], body: [], own: {} },
          inputs: []
        };
        findUndefinedFilters(ast, self.$filter);
        var extra = "";
        var assignable;
        this.stage = "assign";
        if (assignable = assignableAST(ast, this.astBuilder)) {
          this.state.computing = "assign";
          var result = this.nextId();
          this.recurse(assignable, result);
          this.return_(result);
          extra = "fn.assign=" + this.generateFunction("assign", "s,v,l");
        }
        self.stage = "inputs";
        this.state.computing = "fn";
        this.stage = "main";
        this.recurse(ast);
        var fnString = (
          // The build and minification steps remove the string "use strict" from the code, but this is done using a regex.
          // This is a workaround for this until we do a better job at only removing the prefix only when we should.
          '"' + this.USE + " " + this.STRICT + '";\nvar fn=' + this.generateFunction("fn", "s,l") + extra + this.watchFns() + "return fn;"
        );
        if (globalThis.storeFnString) {
          globalThis.storeFnString(fnString);
        }
        var wrappedFn = new Function(
          "$filter",
          "$call",
          "getStringValue",
          "ifDefined",
          "plus",
          "minus",
          "times",
          "divide",
          "modulo",
          "hasOwn",
          "assertSafeValue",
          fnString
        )(
          function() {
            var args = new Array(arguments.length);
            for (var i = 0, len = arguments.length; i < len; i++) {
              args[i] = arguments[i];
            }
            return $apply(self.$filter, /* @__PURE__ */ Object.create(null), args);
          },
          $call,
          getStringValue,
          ifDefined,
          plusFn,
          minusFn,
          timesFn,
          divideFn,
          moduloFn,
          hasOwn,
          assertSafeValue
        );
        var fn = function(s, l) {
          return runWithFunctionConstructorProtection(function() {
            return wrappedFn(s, l);
          });
        };
        fn.assign = function(s, v, l) {
          return runWithFunctionConstructorProtection(function() {
            return wrappedFn.assign(s, v, l);
          });
        };
        this.state = this.stage = void 0;
        fn.ast = ast;
        return fn;
      },
      USE: "use",
      STRICT: "strict",
      watchFns: function() {
        var result = [];
        var fns = this.state.inputs;
        var self = this;
        forEach(fns, function(name) {
          result.push("var " + name + "=" + self.generateFunction(name, "s"));
        });
        if (fns.length) {
          result.push("fn.inputs=[" + fns.join(",") + "];");
        }
        return result.join("");
      },
      generateFunction: function(name, params) {
        return "function(" + params + "){" + this.filterPrefix() + this.varsPrefix(name) + this.body(name) + "};";
      },
      filterPrefix: function() {
        var parts = [];
        var self = this;
        forEach(this.state.filters, function(id, filter) {
          parts.push(id + "=$filter(" + self.escape(filter) + ")");
        });
        if (parts.length) {
          return "var " + parts.join(",") + ";";
        }
        return "";
      },
      varsPrefix: function(section) {
        return this.state[section].vars.length ? "var " + this.state[section].vars.join(",") + ";" : "";
      },
      body: function(section) {
        return this.state[section].body.join("");
      },
      recurse: function(ast, intoId, nameId, recursionFn, create) {
        var left, right, self = this, args, expression, computed;
        recursionFn = recursionFn || noop;
        this.astBuilder.guardSyntax(ast);
        switch (ast.type) {
          case AST.Program:
            forEach(ast.body, function(expression2, pos) {
              self.recurse(
                expression2.expression,
                void 0,
                void 0,
                function(expr) {
                  right = expr;
                }
              );
              if (pos !== ast.body.length - 1) {
                self.current().body.push(right, ";");
              } else {
                self.return_(right);
              }
            });
            break;
          case AST.Literal:
            expression = this.escape(ast.value);
            this.assign(intoId, expression);
            recursionFn(intoId || expression);
            break;
          case AST.UnaryExpression:
            this.recurse(ast.argument, void 0, void 0, function(expr) {
              right = expr;
            });
            expression = ast.operator + "(" + this.ifDefined(right, 0) + ")";
            this.assign(intoId, expression);
            recursionFn(expression);
            break;
          case AST.BinaryExpression:
            this.recurse(ast.left, void 0, void 0, function(expr) {
              left = expr;
            });
            this.recurse(ast.right, void 0, void 0, function(expr) {
              right = expr;
            });
            if (ast.operator === "+") {
              expression = "plus(" + left + "," + right + ")";
            } else if (ast.operator === "-") {
              expression = "minus(" + left + "," + right + ")";
            } else if (ast.operator === "*") {
              expression = "times(" + left + "," + right + ")";
            } else if (ast.operator === "/") {
              expression = "divide(" + left + "," + right + ")";
            } else if (ast.operator === "%") {
              expression = "modulo(" + left + "," + right + ")";
            } else {
              expression = "(" + left + ")" + ast.operator + "(" + right + ")";
            }
            this.assign(intoId, expression);
            recursionFn(expression);
            break;
          case AST.LogicalExpression:
            intoId = intoId || this.nextId();
            self.recurse(ast.left, intoId);
            if (ast.operator === "??") {
              self.if_(
                self.or_(
                  self.isNull(intoId),
                  "typeof " + intoId + " === 'undefined'"
                ),
                self.lazyRecurse(ast.right, intoId)
              );
            } else {
              self.if_(
                ast.operator === "&&" ? intoId : self.not(intoId),
                self.lazyRecurse(ast.right, intoId)
              );
            }
            recursionFn(intoId);
            break;
          case AST.ConditionalExpression:
            intoId = intoId || this.nextId();
            self.recurse(ast.test, intoId);
            self.if_(
              intoId,
              self.lazyRecurse(ast.alternate, intoId),
              self.lazyRecurse(ast.consequent, intoId)
            );
            recursionFn(intoId);
            break;
          case AST.Identifier:
            intoId = intoId || this.nextId();
            var inAssignment = self.current().inAssignment;
            if (nameId) {
              if (inAssignment) {
                nameId.context = this.assign(this.nextId(), "s");
              } else {
                nameId.context = self.stage === "inputs" ? "s" : this.assign(
                  this.nextId(),
                  this.getHasOwnProperty("l", ast.name) + "?l:s"
                );
              }
              nameId.computed = false;
              nameId.name = ast.name;
            }
            self.if_(
              self.stage === "inputs" || self.not(self.getHasOwnProperty("l", ast.name)),
              function() {
                self.if_(self.stage === "inputs" || "s", function() {
                  var tmpId = self.nextId();
                  self.assign(tmpId, self.nonComputedMember("s", ast.name));
                  self.if_(
                    self.or_(
                      self.isNull(tmpId),
                      self.hasOwnProperty_("s", ast.name, false)
                    ),
                    function() {
                      if (create && create !== 1) {
                        self.if_(
                          self.isNull(tmpId),
                          self.lazyAssign(
                            self.nonComputedMember("s", ast.name),
                            "{}"
                          )
                        );
                        self.assign(intoId, self.nonComputedMember("s", ast.name));
                      } else {
                        self.assign(intoId, tmpId);
                      }
                    }
                  );
                });
              },
              intoId && function() {
                self.if_(
                  self.hasOwnProperty_("l", ast.name, false),
                  self.lazyAssign(intoId, self.nonComputedMember("l", ast.name))
                );
              }
            );
            self.current().body.push("assertSafeValue(" + intoId + ");");
            recursionFn(intoId);
            break;
          case AST.MemberExpression:
            left = nameId && (nameId.context = this.nextId()) || this.nextId();
            intoId = intoId || this.nextId();
            self.recurse(
              ast.object,
              left,
              void 0,
              function() {
                var member = null;
                var inAssignment2 = self.current().inAssignment;
                if (ast.computed) {
                  right = self.nextId();
                  if (inAssignment2 || self.state.computing === "assign") {
                    member = self.unsafeComputedMember(left, right);
                  } else {
                    member = self.computedMember(left, right);
                  }
                } else {
                  if (inAssignment2 || self.state.computing === "assign") {
                    member = self.unsafeNonComputedMember(left, ast.property.name);
                  } else {
                    member = self.nonComputedMember(left, ast.property.name);
                  }
                  right = ast.property.name;
                }
                if (right === "__proto__") {
                  return;
                }
                if (ast.computed) {
                  self.recurse(ast.property, right);
                  self.getStringValue(right);
                }
                self.current().body.push("assertSafeValue(" + left + ");");
                self.if_(
                  self.and_(
                    self.notNull(left),
                    self.or_(
                      self.isNull(member),
                      self.hasOwnProperty_(left, right, ast.computed)
                    )
                  ),
                  function() {
                    if (ast.computed) {
                      if (create && create !== 1) {
                        self.if_(self.not(member), self.lazyAssign(member, "{}"));
                      }
                      self.assign(intoId, member);
                      if (nameId) {
                        nameId.computed = true;
                        nameId.name = right;
                      }
                    } else {
                      if (create && create !== 1) {
                        self.if_(
                          self.isNull(member),
                          self.lazyAssign(member, "{}")
                        );
                      }
                      self.assign(intoId, member);
                      if (nameId) {
                        nameId.computed = false;
                        nameId.name = ast.property.name;
                      }
                    }
                  },
                  function() {
                    self.assign(intoId, "undefined");
                  }
                );
                self.current().body.push("assertSafeValue(" + intoId + ");");
                recursionFn(intoId);
              },
              !!create
            );
            break;
          case AST.FilterExpression:
          case AST.CallExpression:
            intoId = intoId || this.nextId();
            if (ast.filter) {
              right = self.filter(ast.callee.name);
              args = [];
              forEach(ast.arguments, function(expr) {
                var argument = self.nextId();
                self.recurse(expr, argument);
                args.push(argument);
              });
              expression = "$call(" + right + "," + right + "," + args.join(",") + ")";
              self.assign(intoId, expression);
              self.current().body.push("assertSafeValue(" + intoId + ");");
              recursionFn(intoId);
            } else {
              right = self.nextId();
              left = {};
              args = [];
              self.recurse(ast.callee, right, left, function() {
                self.if_(
                  self.notNull(right),
                  function() {
                    forEach(ast.arguments, function(expr) {
                      self.recurse(
                        expr,
                        ast.constant ? void 0 : self.nextId(),
                        void 0,
                        function(argument) {
                          args.push(argument);
                        }
                      );
                    });
                    if (left.name) {
                      var x = self.member(left.context, left.name, left.computed);
                      expression = "(" + x + " == null ? null :\n										$call(" + self.unsafeMember(left.context, left.name, left.computed) + ",\n											" + [left.context].concat(args).join(",") + "\n											)\n										)";
                    } else {
                      expression = "$call(" + right + ",Object.create(null)" + (args.length ? "," + args.join(",") : "") + ")";
                    }
                    self.assign(intoId, expression);
                    self.current().body.push("assertSafeValue(" + intoId + ");");
                  },
                  function() {
                    self.assign(intoId, "undefined");
                  }
                );
                recursionFn(intoId);
              });
            }
            break;
          case AST.AssignmentExpression:
            right = this.nextId();
            intoId = intoId || this.nextId();
            left = {};
            self.current().inAssignment = true;
            this.recurse(
              ast.left,
              void 0,
              left,
              function() {
                if (left.computed === false && left.name === "__proto__") {
                  return;
                }
                self.if_(
                  self.and_(
                    left.computed === false ? false : self.noteqeqeq_(
                      "'__proto__'",
                      left.computed ? left.name : "'" + left.name + "'"
                    ),
                    self.notNull(left.context),
                    self.or_(
                      self.hasOwnProperty_(left.context, left.name, left.computed),
                      self.isNull(
                        self.member(left.context, left.name, left.computed)
                      )
                    )
                  ),
                  function() {
                    self.recurse(ast.right, right);
                    expression = self.memberLeft(left.context, left.name, left.computed) + ast.operator + right;
                    self.assign(intoId, expression);
                    recursionFn(intoId || expression);
                  },
                  // ELSE Branch: Blocked / Safe fallback
                  function() {
                    self.assign(intoId, "undefined");
                  }
                );
                self.current().inAssignment = false;
                self.current().inAssignment = true;
              },
              1
            );
            self.current().inAssignment = false;
            break;
          case AST.ArrayExpression:
            args = [];
            forEach(ast.elements, function(expr) {
              self.recurse(
                expr,
                ast.constant ? void 0 : self.nextId(),
                void 0,
                function(argument) {
                  args.push(argument);
                }
              );
            });
            expression = "[" + args.join(",") + "]";
            this.assign(intoId, expression);
            recursionFn(intoId || expression);
            break;
          case AST.ObjectExpression:
            args = [];
            computed = false;
            forEach(ast.properties, function(property) {
              if (property.computed) {
                computed = true;
              }
            });
            if (computed) {
              intoId = intoId || this.nextId();
              this.assign(intoId, "{}");
              forEach(ast.properties, function(property) {
                if (property.computed) {
                  left = self.nextId();
                  self.recurse(property.key, left);
                } else {
                  if (property.key.type === "Literal" && property.key.value === "__proto__") {
                    return;
                  }
                  if (property.key.type === "Identifier" && property.key.name === "__proto__") {
                    return;
                  }
                  left = property.key.type === AST.Identifier ? property.key.name : "" + property.key.value;
                }
                right = self.nextId();
                self.recurse(property.value, right);
                self.assign(
                  self.unsafeMember(intoId, left, property.computed),
                  right
                );
              });
            } else {
              forEach(ast.properties, function(property) {
                if (property.key.name === "__proto__") {
                  return;
                }
                self.recurse(
                  property.value,
                  ast.constant ? void 0 : self.nextId(),
                  void 0,
                  function(expr) {
                    args.push(
                      self.escape(
                        property.key.type === AST.Identifier ? property.key.name : "" + property.key.value
                      ) + ":" + expr
                    );
                  }
                );
              });
              expression = "{" + args.join(",") + "}";
              this.assign(intoId, expression);
            }
            recursionFn(intoId || expression);
            break;
          case AST.ThisExpression:
            this.assign(intoId, "s");
            self.current().body.push("assertSafeValue(" + (intoId || "s") + ");");
            recursionFn(intoId || "s");
            break;
          case AST.LocalsExpression:
            this.assign(intoId, "l");
            self.current().body.push("assertSafeValue(" + (intoId || "l") + ");");
            recursionFn(intoId || "l");
            break;
          case AST.NGValueParameter:
            this.assign(intoId, "v");
            recursionFn(intoId || "v");
            break;
        }
      },
      getHasOwnProperty: function(element, property) {
        var key = element + "." + property;
        var own = this.current().own;
        if (!hasOwn(own, key)) {
          own[key] = this.nextId(
            false,
            element + "&&(" + this.escape(property) + " in " + element + ")"
          );
        }
        return own[key];
      },
      assign: function(id, value) {
        if (!id) {
          return;
        }
        this.current().body.push(id, "=", value, ";");
        return id;
      },
      filter: function(filterName) {
        if (!hasOwn(this.state.filters, filterName)) {
          this.state.filters[filterName] = this.nextId(true);
        }
        return this.state.filters[filterName];
      },
      ifDefined: function(id, defaultValue) {
        return "ifDefined(" + id + "," + this.escape(defaultValue) + ")";
      },
      plus: function(left, right) {
        return "plus(" + left + "," + right + ")";
      },
      return_: function(id) {
        this.current().body.push("return ", id, ";");
      },
      if_: function(test, alternate, consequent) {
        if (test === true) {
          alternate();
        } else {
          var body = this.current().body;
          body.push("if(", test, "){");
          alternate();
          body.push("}");
          if (consequent) {
            body.push("else{");
            consequent();
            body.push("}");
          }
        }
      },
      or_: function() {
        var args = Array.prototype.slice.call(arguments);
        return "(" + args.join(") || (") + ")";
      },
      hasOwnProperty_: function(obj, prop, computed) {
        if (computed) {
          return "(hasOwn(" + obj + "," + prop + "))";
        }
        return "(hasOwn(" + obj + ",'" + prop + "'))";
      },
      and_: function() {
        var args = Array.prototype.slice.call(arguments);
        var myArgs = [];
        for (var i = 0, len = args.length; i < len; i++) {
          var arg = args[i];
          if (arg == false) {
            continue;
          }
          myArgs.push(arg);
        }
        return "(" + myArgs.join(") && (") + ")";
      },
      not: function(expression) {
        return "!(" + expression + ")";
      },
      isNull: function(expression) {
        return expression + "==null";
      },
      notNull: function(expression) {
        return expression + "!=null";
      },
      eqeqeq_: function(a, b) {
        return "(" + a + "===" + b + ")";
      },
      noteqeqeq_: function(a, b) {
        return "(" + a + "!==" + b + ")";
      },
      nonComputedMember: function(left, right) {
        var SAFE_IDENTIFIER = /^[$_a-zA-Z][$_a-zA-Z0-9]*$/;
        var UNSAFE_CHARACTERS = /[^$_a-zA-Z0-9]/g;
        var expr = "";
        if (SAFE_IDENTIFIER.test(right)) {
          expr = left + "." + right;
        } else {
          right = right.replace(UNSAFE_CHARACTERS, this.stringEscapeFn);
          expr = left + '["' + right + '"]';
        }
        return expr;
      },
      unsafeComputedMember: function(left, right) {
        return left + "[" + right + "]";
      },
      unsafeNonComputedMember: function(left, right) {
        return this.nonComputedMember(left, right);
      },
      computedMember: function(left, right) {
        if (this.state.computing === "assign") {
          return this.unsafeComputedMember(left, right);
        }
        return "(hasOwn(" + left + "," + right + ") ? " + left + "[" + right + "] : undefined)";
      },
      unsafeMember: function(left, right, computed) {
        if (computed) {
          return this.unsafeComputedMember(left, right);
        }
        return this.unsafeNonComputedMember(left, right);
      },
      member: function(left, right, computed) {
        if (computed) {
          return this.computedMember(left, right);
        }
        return this.nonComputedMember(left, right);
      },
      memberLeft: function(left, right, computed) {
        if (!computed) {
          right = "'" + right + "'";
        }
        return left + "[" + right + "]";
      },
      getStringValue: function(item) {
        this.assign(item, "getStringValue(" + item + ")");
      },
      lazyRecurse: function(ast, intoId, nameId, recursionFn, create) {
        var self = this;
        return function() {
          self.recurse(ast, intoId, nameId, recursionFn, create);
        };
      },
      lazyAssign: function(id, value) {
        var self = this;
        return function() {
          self.assign(id, value);
        };
      },
      stringEscapeRegex: /[^ a-zA-Z0-9]/g,
      stringEscapeFn: function(c) {
        return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4);
      },
      escape: function(value) {
        if (isString(value)) {
          return "'" + value.replace(this.stringEscapeRegex, this.stringEscapeFn) + "'";
        }
        if (isNumber(value)) {
          return value.toString();
        }
        if (value === true) {
          return "true";
        }
        if (value === false) {
          return "false";
        }
        if (value === null) {
          return "null";
        }
        if (typeof value === "undefined") {
          return "undefined";
        }
        throw $parseMinErr("esc", "IMPOSSIBLE");
      },
      nextId: function(skip, init) {
        var id = "v" + this.state.nextId++;
        if (!skip) {
          this.current().vars.push(id + (init ? "=" + init : ""));
        }
        return id;
      },
      current: function() {
        return this.state[this.state.computing];
      }
    };
    function ASTInterpreter(astBuilder, $filter) {
      this.astBuilder = astBuilder;
      this.$filter = $filter;
    }
    function assertSafeValue(value) {
      var dangerousObjects = [
        globalThis,
        /* Eval is just used to say that this value should not be the result of an expression */
        /* eslint-disable-next-line no-eval */
        eval,
        setTimeout,
        setInterval,
        Object,
        Function
      ];
      var isDangerousObject = false;
      for (var i = 0; i < dangerousObjects.length; i++) {
        if (dangerousObjects[i] === value) {
          isDangerousObject = true;
        }
      }
      if (isDangerousObject) {
        throw new Error(
          "Security Error: Direct operations on the global scope are forbidden."
        );
      }
      if (typeof value === "string" && value.length > MAX_STRING_LENGTH) {
        throw new Error("string too long");
      }
    }
    ASTInterpreter.prototype = {
      compile: function(expression) {
        var self = this;
        var ast = this.astBuilder.ast(expression);
        findUndefinedFilters(ast, self.$filter);
        var assignable;
        var assign;
        if (assignable = assignableAST(ast, this.astBuilder)) {
          assign = this.recurse(assignable);
        }
        var expressions = [];
        forEach(ast.body, function(expression2) {
          expressions.push(self.recurse(expression2.expression));
        });
        var wrappedFn = ast.body.length === 0 ? noop : ast.body.length === 1 ? expressions[0] : function(scope, locals) {
          var lastValue;
          forEach(expressions, function(exp) {
            lastValue = exp(scope, locals);
          });
          return lastValue;
        };
        if (assign) {
          wrappedFn.assign = function(scope, value, locals) {
            return assign(scope, locals, value);
          };
        }
        var fn = function(scope, locals) {
          return runWithFunctionConstructorProtection(function() {
            return wrappedFn(scope, locals);
          });
        };
        fn.assign = function(scope, value, locals) {
          return runWithFunctionConstructorProtection(function() {
            return wrappedFn.assign(scope, value, locals);
          });
        };
        fn.ast = ast;
        return fn;
      },
      recurse: function(ast, context, create) {
        var left, right, self = this, args;
        this.astBuilder.guardSyntax(ast);
        switch (ast.type) {
          case AST.Literal:
            return this.value(ast.value, context);
          case AST.UnaryExpression:
            right = this.recurse(ast.argument);
            return this["unary" + ast.operator](right, context);
          case AST.BinaryExpression:
            left = this.recurse(ast.left);
            right = this.recurse(ast.right);
            return this["binary" + ast.operator](left, right, context);
          case AST.LogicalExpression:
            left = this.recurse(ast.left);
            right = this.recurse(ast.right);
            return this["binary" + ast.operator](left, right, context);
          case AST.ConditionalExpression:
            return this["ternary?:"](
              this.recurse(ast.test),
              this.recurse(ast.alternate),
              this.recurse(ast.consequent),
              context
            );
          case AST.Identifier:
            return self.identifier(ast.name, context, create);
          case AST.MemberExpression:
            left = this.recurse(ast.object, false, !!create);
            assertSafeValue(left);
            if (!ast.computed) {
              right = ast.property.name;
            }
            if (ast.computed) {
              right = this.recurse(ast.property);
            }
            return ast.computed ? this.computedMember(left, right, context, create) : this.nonComputedMember(left, right, context, create);
          case AST.FilterExpression:
          case AST.CallExpression:
            args = [];
            forEach(ast.arguments, function(expr) {
              args.push(self.recurse(expr));
            });
            if (!ast.filter) {
              right = this.recurse(ast.callee, true);
            }
            return ast.filter ? function(scope, locals, assign) {
              if (ast.filter) {
                right = self.$filter(ast.callee.name);
              }
              var values = [];
              for (var i = 0; i < args.length; ++i) {
                values.push(args[i](scope, locals, assign));
              }
              var value = $apply(right, right, values);
              assertSafeValue(value);
              return context ? { context: void 0, name: void 0, value } : value;
            } : function(scope, locals, assign) {
              var rhs = right(scope, locals, assign);
              var value;
              if (rhs.value != null) {
                var values = [];
                for (var i = 0; i < args.length; ++i) {
                  values.push(args[i](scope, locals, assign));
                }
                if (typeof rhs.value === "function") {
                  value = $apply(
                    rhs.value,
                    rhs.context != null ? rhs.context : /* @__PURE__ */ Object.create(null),
                    values
                  );
                  assertSafeValue(value);
                }
              }
              return context ? { value } : value;
            };
          case AST.AssignmentExpression:
            left = this.recurse(ast.left, true, 1);
            right = this.recurse(ast.right);
            return function(scope, locals, assign) {
              var lhs = left(scope, false, assign);
              var rhs = right(scope, locals, assign);
              if (lhs.context) {
                if (hasOwn(lhs.context, lhs.name) || lhs.context[lhs.name] == null) {
                  lhs.context[lhs.name] = rhs;
                }
                return context ? { value: rhs } : rhs;
              }
              return null;
            };
          case AST.ArrayExpression:
            args = [];
            forEach(ast.elements, function(expr) {
              args.push(self.recurse(expr));
            });
            return function(scope, locals, assign) {
              var value = [];
              for (var i = 0; i < args.length; ++i) {
                value.push(args[i](scope, locals, assign));
              }
              return context ? { value } : value;
            };
          case AST.ObjectExpression:
            args = [];
            forEach(ast.properties, function(property) {
              if (property.computed) {
                args.push({
                  key: self.recurse(property.key),
                  computed: true,
                  value: self.recurse(property.value)
                });
              } else {
                args.push({
                  key: property.key.type === AST.Identifier ? property.key.name : "" + property.key.value,
                  computed: false,
                  value: self.recurse(property.value)
                });
              }
            });
            return function(scope, locals, assign) {
              var value = {};
              for (var i = 0; i < args.length; ++i) {
                var key;
                if (args[i].computed) {
                  key = args[i].key(scope, locals, assign);
                } else {
                  key = args[i].key;
                }
                if (key === "__proto__") {
                  continue;
                }
                value[key] = args[i].value(scope, locals, assign);
              }
              return context ? { value } : value;
            };
          case AST.ThisExpression:
            return function(scope) {
              assertSafeValue(scope);
              return context ? { value: scope } : scope;
            };
          case AST.LocalsExpression:
            return function(scope, locals) {
              assertSafeValue(locals);
              return context ? { value: locals } : locals;
            };
          case AST.NGValueParameter:
            return function(scope, locals, assign) {
              return context ? { value: assign } : assign;
            };
        }
      },
      "unary+": function(argument, context) {
        return function(scope, locals, assign) {
          var arg = argument(scope, locals, assign);
          if (isDefined(arg)) {
            arg = +arg;
          } else {
            arg = 0;
          }
          return context ? { value: arg } : arg;
        };
      },
      "unary-": function(argument, context) {
        return function(scope, locals, assign) {
          var arg = argument(scope, locals, assign);
          if (isDefined(arg)) {
            arg = -arg;
          } else {
            arg = -0;
          }
          return context ? { value: arg } : arg;
        };
      },
      "unary!": function(argument, context) {
        return function(scope, locals, assign) {
          var arg = !argument(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary+": function(left, right, context) {
        return function(scope, locals, assign) {
          var lhs = left(scope, locals, assign);
          var rhs = right(scope, locals, assign);
          var arg = plusFn(lhs, rhs);
          return context ? { value: arg } : arg;
        };
      },
      "binary-": function(left, right, context) {
        return function(scope, locals, assign) {
          var lhs = left(scope, locals, assign);
          var rhs = right(scope, locals, assign);
          var arg = minusFn(lhs, rhs);
          return context ? { value: arg } : arg;
        };
      },
      "binary*": function(left, right, context) {
        return function(scope, locals, assign) {
          var lhs = left(scope, locals, assign);
          var rhs = right(scope, locals, assign);
          var arg = timesFn(lhs, rhs);
          return context ? { value: arg } : arg;
        };
      },
      "binary/": function(left, right, context) {
        return function(scope, locals, assign) {
          var lhs = left(scope, locals, assign);
          var rhs = right(scope, locals, assign);
          var arg = divideFn(lhs, rhs);
          return context ? { value: arg } : arg;
        };
      },
      "binary%": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = moduloFn(
            left(scope, locals, assign),
            right(scope, locals, assign)
          );
          return context ? { value: arg } : arg;
        };
      },
      "binary===": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = left(scope, locals, assign) === right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary!==": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = left(scope, locals, assign) !== right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary==": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = left(scope, locals, assign) == right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary!=": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = left(scope, locals, assign) != right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary<": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = left(scope, locals, assign) < right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary>": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = left(scope, locals, assign) > right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary<=": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = left(scope, locals, assign) <= right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary>=": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = left(scope, locals, assign) >= right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary&&": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = left(scope, locals, assign) && right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary||": function(left, right, context) {
        return function(scope, locals, assign) {
          var arg = left(scope, locals, assign) || right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "binary??": function(left, right, context) {
        return function(scope, locals, assign) {
          var lhs = left(scope, locals, assign);
          var arg = lhs != null && typeof lhs !== "undefined" ? lhs : right(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      "ternary?:": function(test, alternate, consequent, context) {
        return function(scope, locals, assign) {
          var arg = test(scope, locals, assign) ? alternate(scope, locals, assign) : consequent(scope, locals, assign);
          return context ? { value: arg } : arg;
        };
      },
      value: function(value, context) {
        return function() {
          return context ? { context: void 0, name: void 0, value } : value;
        };
      },
      identifier: function(name, context, create) {
        return function(scope, locals) {
          var base = locals && name in locals ? locals : scope;
          if (create && create !== 1 && base && base[name] == null) {
            base[name] = {};
          }
          var value;
          if (base && hasOwn(base, name)) {
            value = base[name];
          }
          assertSafeValue(value);
          if (context) {
            return { context: base, name, value };
          }
          return value;
        };
      },
      computedMember: function(left, right, context, create) {
        return function(scope, locals, assign) {
          var lhs = left(scope, locals, assign);
          assertSafeValue(lhs);
          var rhs;
          var value;
          if (lhs != null) {
            rhs = right(scope, locals, assign);
            rhs = getStringValue(rhs);
            if (create && create !== 1) {
              if (lhs && !lhs[rhs]) {
                lhs[rhs] = {};
              }
            }
            if (hasOwn(lhs, rhs)) {
              value = lhs[rhs];
            }
          }
          assertSafeValue(value);
          if (context) {
            return { context: lhs, name: rhs, value };
          }
          return value;
        };
      },
      nonComputedMember: function(left, right, context, create) {
        return function(scope, locals, assign) {
          var lhs = left(scope, locals, assign);
          assertSafeValue(lhs);
          if (create && create !== 1) {
            if (lhs && lhs[right] == null) {
              lhs[right] = {};
            }
          }
          var value = void 0;
          if (lhs != null && hasOwn(lhs, right)) {
            value = lhs[right];
          }
          assertSafeValue(value);
          if (context) {
            return { context: lhs, name: right, value };
          }
          return value;
        };
      }
    };
    var Parser = function Parser2(lexer, $filter, options) {
      this.lexer = lexer;
      this.$filter = $filter;
      options = options || {};
      options.handleThis = options.handleThis != null ? options.handleThis : true;
      this.options = options;
      this.ast = new AST(lexer, options);
      this.ast.selfReferential = {
        $locals: { type: AST.LocalsExpression }
      };
      if (options.handleThis) {
        this.ast.selfReferential.this = { type: AST.ThisExpression };
      }
      this.astCompiler = options.csp ? new ASTInterpreter(this.ast, $filter) : new ASTCompiler(this.ast, $filter);
    };
    Parser.prototype = {
      constructor: Parser,
      parse: function(text) {
        return this.astCompiler.compile(text);
      }
    };
    exports.Lexer = Lexer;
    exports.Parser = Parser;
  }
});

// node_modules/angular-expressions/lib/main.js
var require_main = __commonJS({
  "node_modules/angular-expressions/lib/main.js"(exports) {
    "use strict";
    var parse = require_parse();
    var filters = /* @__PURE__ */ Object.create(null);
    var Lexer = parse.Lexer;
    var Parser = parse.Parser;
    var nativeSlice = Array.prototype.slice;
    var nativeHasOwn = Object.prototype.hasOwnProperty;
    var nativeCall = Function.prototype.call;
    var nativeApply = Function.prototype.apply;
    var hasOwn = nativeCall.bind(nativeCall, nativeHasOwn);
    var $apply = nativeCall.bind(nativeCall, nativeApply);
    var slice = nativeCall.bind(nativeCall, nativeSlice);
    var defaultCacheLimit = 256;
    function LruNode(key, value) {
      this.key = key;
      this.value = value;
      this.prev = null;
      this.next = null;
    }
    function isInteger(value) {
      return typeof value === "number" && isFinite(value) && Math.floor(value) === value;
    }
    function LruCache(limit) {
      if (!isInteger(limit) || limit < 0) {
        throw new Error("limit must be a non-negative integer");
      }
      this.limit = limit;
      this.size = 0;
      this.cache = /* @__PURE__ */ Object.create(null);
      this.head = null;
      this.tail = null;
    }
    LruCache.prototype._moveToHead = function(node) {
      if (node === this.head) {
        return;
      }
      if (node.prev) {
        node.prev.next = node.next;
      }
      if (node.next) {
        node.next.prev = node.prev;
      }
      if (node === this.tail) {
        this.tail = node.prev;
      }
      node.next = this.head;
      node.prev = null;
      if (this.head) {
        this.head.prev = node;
      }
      this.head = node;
      if (!this.tail) {
        this.tail = node;
      }
    };
    LruCache.prototype._removeTail = function() {
      if (!this.tail) {
        return null;
      }
      var oldTail = this.tail;
      if (this.tail.prev) {
        this.tail = this.tail.prev;
        this.tail.next = null;
      } else {
        this.head = null;
        this.tail = null;
      }
      return oldTail;
    };
    LruCache.prototype.get = function(key) {
      if (hasOwn(this.cache, key)) {
        var node = this.cache[key];
        this._moveToHead(node);
        return node.value;
      }
      return void 0;
    };
    LruCache.prototype.set = function(key, value) {
      if (hasOwn(this.cache, key)) {
        var node = this.cache[key];
        node.value = value;
        this._moveToHead(node);
      } else {
        var newNode = new LruNode(key, value);
        this.cache[key] = newNode;
        if (!this.head) {
          this.head = newNode;
          this.tail = newNode;
        } else {
          newNode.next = this.head;
          this.head.prev = newNode;
          this.head = newNode;
        }
        this.size++;
        if (this.size > this.limit) {
          var evicted = this._removeTail();
          if (evicted) {
            delete this.cache[evicted.key];
            this.size--;
          }
        }
      }
    };
    LruCache.prototype.setMaxSize = function(newSize) {
      if (!isInteger(newSize) || newSize < 0) {
        throw new Error("limit must be a non-negative integer");
      }
      this.limit = newSize;
      while (this.size > this.limit) {
        var evicted = this._removeTail();
        if (evicted) {
          delete this.cache[evicted.key];
          this.size--;
        } else {
          break;
        }
      }
    };
    function addOptionDefaults(options) {
      options = options || /* @__PURE__ */ Object.create(null);
      options.filters = options.filters || filters;
      return options;
    }
    function getParserOptions(options) {
      return {
        handleThis: options.handleThis != null ? options.handleThis : true,
        csp: options.csp != null ? options.csp : false,
        disabledSyntaxes: options.disabledSyntaxes != null ? options.disabledSyntaxes : [],
        literals: options.literals != null ? options.literals : {
          true: true,
          false: false,
          null: null,
          undefined: void 0
        }
      };
    }
    function compile2(src, options) {
      if (typeof src !== "string") {
        throw new TypeError(
          "src must be a string, instead saw '" + typeof src + "'"
        );
      }
      options = addOptionDefaults(options);
      var parserOptions = getParserOptions(options);
      var lexerOptions = Object.assign({}, options, parserOptions);
      var lexer = new Lexer(lexerOptions);
      var filters2 = /* @__PURE__ */ Object.create(null);
      if (options.filters) {
        var keys = Object.keys(options.filters);
        for (var i = 0, len = keys.length; i < len; i++) {
          var key = keys[i];
          var value = options.filters[key];
          if (typeof value === "function") {
            filters2[key] = value;
          }
        }
      }
      function getFilter(name) {
        if (hasOwn(filters2, name)) {
          return filters2[name];
        }
      }
      var parser2 = new Parser(lexer, getFilter, parserOptions);
      delete options.src;
      var allOptions = {};
      for (var k in options) {
        if (k === "cache" || k === "filters") {
          continue;
        }
        allOptions[k] = options[k];
      }
      var cacheKey2 = JSON.stringify(Object.assign({ src }, allOptions));
      var cache = compile2.cache.get(cacheKey2);
      if (!cache) {
        var fn = parser2.parse(src);
        cache = {
          fn,
          parser: parser2
        };
        compile2.cache.set(cacheKey2, cache);
      }
      function run() {
        cache.parser.astCompiler.$filter = getFilter;
        var args = slice(arguments);
        return $apply(cache.fn, /* @__PURE__ */ Object.create(null), args);
      }
      function runAssign() {
        cache.parser.astCompiler.$filter = getFilter;
        var args = slice(arguments);
        return $apply(cache.fn.assign, /* @__PURE__ */ Object.create(null), args);
      }
      run.ast = cache.fn.ast;
      run.assign = runAssign;
      return run;
    }
    compile2.cache = new LruCache(defaultCacheLimit);
    exports.Lexer = Lexer;
    exports.Parser = Parser;
    exports.compile = compile2;
    exports.filters = filters;
  }
});

// packages/engine/src/session/snapshot.ts
function createStore(initial) {
  const listeners = /* @__PURE__ */ new Set();
  let current = Object.freeze(initial);
  let closed = false;
  const store = {
    getSnapshot: () => current,
    subscribe(listener) {
      if (!closed) {
        listeners.add(listener);
      }
      return () => listeners.delete(listener);
    }
  };
  return {
    store,
    publish(next) {
      if (closed) {
        return;
      }
      current = Object.freeze(next);
      for (const listener of [...listeners]) {
        if (listeners.has(listener)) {
          listener();
        }
      }
    },
    close() {
      closed = true;
      listeners.clear();
    }
  };
}

// packages/engine/src/boot/controller.ts
var BootError = class extends Error {
  constructor(phase, message, packId, retryable = true) {
    super(message);
    this.phase = phase;
    this.packId = packId;
    this.retryable = retryable;
  }
};
function createBootController(initialize, title, initialPhase = "initialize") {
  const state = createStore({ phase: "idle", completed: 0 });
  let abort;
  let pending;
  let closed = false;
  let taskId = 0;
  function cancel() {
    if (!abort) {
      return;
    }
    const stop = abort;
    abort = void 0;
    pending = void 0;
    stop();
    state.publish({ phase: "cancelled", completed: 0, taskId });
  }
  function run() {
    const callbacks = /* @__PURE__ */ new Set();
    let cancelled = false;
    const id = ++taskId;
    const task = {
      id,
      assertCurrent() {
        if (closed || cancelled || id !== taskId) {
          throw Error("Boot cancelled");
        }
      },
      report(progress) {
        if (!closed && !cancelled && id === taskId && abort) {
          state.publish({ ...progress, taskId: id });
        }
      },
      get cancelled() {
        return cancelled;
      },
      onCancel(callback) {
        if (cancelled) {
          callback();
        } else {
          callbacks.add(callback);
        }
        return () => callbacks.delete(callback);
      }
    };
    function releaseResources() {
      cancelled = true;
      for (const callback of callbacks) {
        try {
          callback();
        } catch {
        }
      }
      callbacks.clear();
    }
    const cancellation = new Promise((resolve2) => {
      abort = () => {
        releaseResources();
        resolve2();
      };
    });
    const work = Promise.resolve().then(async () => {
      if (task.cancelled) {
        return;
      }
      try {
        await initialize(task);
      } catch (error) {
        if (task.cancelled) {
          return;
        }
        abort = void 0;
        const previous = state.store.getSnapshot();
        const failure = error instanceof BootError ? error : new BootError(previous.phase, String(error), previous.packId);
        releaseResources();
        state.publish({
          phase: "error",
          taskId: id,
          packId: failure.packId,
          completed: 0,
          error: Object.freeze({
            at: failure.phase,
            message: failure.message,
            retryable: failure.retryable
          })
        });
        throw error;
      }
      if (task.cancelled) {
        return;
      }
      abort = void 0;
      callbacks.clear();
      title();
      state.publish({ phase: "ready", completed: 1, taskId: id });
    });
    const result = Promise.race([work, cancellation]);
    pending = result;
    state.publish({ phase: initialPhase, completed: 0, taskId: id });
    return result;
  }
  const bootState = {
    ...state.store,
    cancel,
    retry() {
      const { phase, error } = state.store.getSnapshot();
      if (!closed && (phase === "cancelled" || error?.retryable)) {
        return run();
      }
      return pending ?? Promise.resolve();
    }
  };
  return {
    bootState,
    boot() {
      if (!closed && state.store.getSnapshot().phase === "idle") {
        return run();
      }
      return pending ?? Promise.resolve();
    },
    close() {
      closed = true;
      state.close();
      cancel();
    }
  };
}

// packages/engine/src/runtime/scene.ts
function emptyScene() {
  return {
    sceneName: "",
    sceneUrl: "",
    sentenceList: [],
    assetsList: [],
    subSceneList: []
  };
}
var SceneManager = class {
  constructor() {
    this.settledScenes = /* @__PURE__ */ new Set();
    this.settledAssets = /* @__PURE__ */ new Set();
    this.sceneData = {
      currentSentenceId: 0,
      sceneStack: [],
      currentScene: emptyScene(),
      currentLocals: {}
    };
    this.lockSceneWrite = false;
    this.sceneWritePromise = null;
  }
  resetScene() {
    this.sceneData.currentSentenceId = 0;
    this.sceneData.sceneStack = [];
    this.sceneData.currentScene = emptyScene();
    this.sceneData.currentLocals = {};
    this.sceneWritePromise = null;
    this.settledScenes.clear();
    this.settledAssets.clear();
  }
  pushFrame(locals, writeReturnTo) {
    const data = this.sceneData;
    data.sceneStack.push({
      sceneName: data.currentScene.sceneName,
      sceneUrl: data.currentScene.sceneUrl,
      continueLine: data.currentSentenceId,
      locals: data.currentLocals,
      writeReturnTo
    });
    data.currentLocals = locals;
  }
  popFrame() {
    const entry = this.sceneData.sceneStack.pop();
    if (entry) {
      this.sceneData.currentLocals = entry.locals ?? {};
    }
    return entry;
  }
};

// packages/engine/src/session/lifecycle.ts
var Lifecycle = class {
  constructor(clock) {
    this.clock = clock;
    this.cleanup = /* @__PURE__ */ new Set();
    this.writes = Promise.resolve();
    this.closed = false;
    this.onDispose = (cleanup) => {
      if (this.closed) {
        cleanup();
      } else {
        this.cleanup.add(cleanup);
      }
      return () => this.cleanup.delete(cleanup);
    };
    this.after = (callback, ms) => this.schedule("after", callback, ms);
    this.every = (callback, ms) => this.schedule("every", callback, ms);
    // Preserve the caller's rejection without poisoning the next write or disposal.
    this.enqueueWrite = (write) => {
      if (this.closed) {
        return Promise.reject(new Error("Engine disposed"));
      }
      const result = this.writes.then(write);
      this.writes = result.then(
        () => {
        },
        () => {
        }
      );
      return result;
    };
  }
  get disposed() {
    return this.closed;
  }
  schedule(mode, callback, ms) {
    if (this.closed) {
      return () => {
      };
    }
    const stop = this.clock[mode](() => {
      if (this.closed || !this.cleanup.has(cancel)) {
        return;
      }
      if (mode === "after") {
        this.cleanup.delete(cancel);
      }
      callback();
    }, ms);
    const cancel = () => {
      if (this.cleanup.delete(cancel)) {
        stop();
      }
    };
    this.cleanup.add(cancel);
    return cancel;
  }
  createEvent() {
    const channels = /* @__PURE__ */ new Map();
    this.onDispose(() => channels.clear());
    return {
      on: (callback, id = "") => {
        if (this.closed) {
          return;
        }
        let listeners = channels.get(id);
        if (!listeners) {
          listeners = /* @__PURE__ */ new Set();
          channels.set(id, listeners);
        }
        listeners.add(callback);
      },
      off(callback, id = "") {
        const listeners = channels.get(id);
        listeners?.delete(callback);
        if (!listeners?.size) {
          channels.delete(id);
        }
      },
      emit: (message, id = "") => {
        const listeners = channels.get(id);
        if (!listeners) {
          return;
        }
        for (const listener of [...listeners]) {
          if (!this.closed && listeners.has(listener)) {
            listener(message);
          }
        }
      }
    };
  }
  close() {
    if (this.closing) {
      return this.closing;
    }
    this.closed = true;
    const errors = [];
    this.closing = this.writes.then(() => {
      if (errors.length) {
        throw errors[0];
      }
    });
    for (const cleanup of this.cleanup) {
      try {
        cleanup();
      } catch (error) {
        errors.push(error);
      }
    }
    this.cleanup.clear();
    return this.closing;
  }
};

// packages/engine/src/session/createEngine.ts
function createHostedEngine(options) {
  const lifecycle = new Lifecycle(options.clock);
  const sceneManager = new SceneManager();
  const { cloneStage } = options;
  let calculation = cloneStage(options.initialStage);
  let committed = cloneStage(calculation);
  let committedScene = null;
  let fast = false;
  const view = createStore({
    phase: "idle",
    sceneId: null,
    dialog: Object.freeze([]),
    choice: null,
    fast
  });
  function publish(phase) {
    if (lifecycle.disposed || phase === "idle") {
      return;
    }
    const previous = view.store.getSnapshot();
    const playing = phase === "playing";
    const sceneId2 = playing ? committedScene : null;
    const segments = committed.currentDialogSegments;
    let dialog = [];
    if (playing && segments?.length) {
      dialog = [...segments];
    } else if (playing && committed.showText) {
      dialog = [committed.showText];
    }
    if (previous.phase === phase && previous.sceneId === sceneId2 && previous.fast === fast && previous.dialog.length === dialog.length && dialog.every((text, i) => previous.dialog[i] === text)) {
      return;
    }
    view.publish({ phase, sceneId: sceneId2, dialog: Object.freeze([...dialog]), choice: null, fast });
  }
  const runtime = options.createRuntime({
    sceneManager,
    get calculation() {
      return calculation;
    },
    get committed() {
      return committed;
    },
    get disposed() {
      return lifecycle.disposed;
    },
    get fast() {
      return fast;
    },
    set fast(value) {
      if (lifecycle.disposed || value === fast) {
        return;
      }
      fast = value;
      publish(view.store.getSnapshot().phase);
    },
    replaceStage(stage) {
      if (!lifecycle.disposed) {
        calculation = cloneStage(stage);
      }
    },
    commitStage(sceneId2 = sceneManager.sceneData.currentScene.sceneName) {
      if (lifecycle.disposed) {
        return;
      }
      committed = cloneStage(calculation);
      committedScene = sceneId2 || null;
      publish(view.store.getSnapshot().phase);
    },
    setPhase(phase) {
      if (view.store.getSnapshot().phase !== "idle") {
        publish(phase);
      }
    },
    after: lifecycle.after,
    every: lifecycle.every,
    createEvent: lifecycle.createEvent.bind(lifecycle),
    enqueueWrite: lifecycle.enqueueWrite,
    onDispose: lifecycle.onDispose
  });
  const boot = createBootController(
    (task) => runtime.initialize(task),
    () => publish("title")
  );
  let starting;
  lifecycle.onDispose(boot.close);
  return {
    ...view.store,
    bootState: boot.bootState,
    boot: boot.boot,
    start() {
      if (lifecycle.disposed || boot.bootState.getSnapshot().phase !== "ready") {
        return Promise.reject(new Error("Engine not ready"));
      }
      if (starting) {
        return starting;
      }
      if (view.store.getSnapshot().phase !== "title") {
        return Promise.resolve();
      }
      starting = Promise.resolve().then(async () => {
        if (lifecycle.disposed) {
          return;
        }
        await runtime.start();
        if (view.store.getSnapshot().phase === "title") {
          publish("playing");
        }
      }).finally(() => {
        starting = void 0;
      });
      return starting;
    },
    dispose() {
      view.close();
      return lifecycle.close();
    }
  };
}

// packages/engine/src/runtime/variables.ts
var import_angular_expressions = __toESM(require_main(), 1);
function scalar(value) {
  if (typeof value !== "string") {
    return value;
  }
  if (value === "true" || value === "false") {
    return value === "true";
  }
  return value.trim() !== "" && Number.isFinite(Number(value)) ? Number(value) : value;
}
function evaluate(raw, scope, condition = false) {
  const text = raw.trim();
  if (!text) {
    return condition || "";
  }
  if (Object.prototype.hasOwnProperty.call(scope, text)) {
    const value = scope[text];
    return Array.isArray(value) ? value.join(",") : value;
  }
  if (!condition && !/[+\-*/()<>=!'"&|]/.test(text)) {
    return scalar(text);
  }
  const random = /^random\(([^()]*)\)$/.exec(text);
  if (random) {
    const bounds = random[1].split(",").map(Number);
    if (!random[1]) {
      return Math.random();
    }
    const [min, max] = bounds.length === 1 ? [0, bounds[0]] : bounds;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  try {
    const result = (0, import_angular_expressions.compile)(text, {
      disabledSyntaxes: [
        "AssignmentExpression",
        "CallExpression",
        "FilterExpression",
        "MemberExpression",
        "ThisExpression"
      ]
    })(scope);
    if (typeof result === "string" || typeof result === "boolean" || typeof result === "number" && Number.isFinite(result)) {
      return result;
    }
  } catch {
  }
  return condition ? false : text;
}
function resolve(sentence, scope) {
  const interpolate = (text) => text.replace(
    /(?<!\\)\{([^{}]+)\}/g,
    (all, key) => Object.prototype.hasOwnProperty.call(scope, key) ? String(scope[key]) : all
  ).replace(/\\([{}])/g, "$1");
  const args = /* @__PURE__ */ Object.create(null);
  for (const { key, value } of sentence.args) {
    args[key] = typeof value === "string" ? interpolate(value) : value;
  }
  return { content: interpolate(sentence.content), args };
}

// packages/engine/src/runtime/config.ts
function parseConfig(reader, raw) {
  const values = {};
  for (const { command, args } of reader.parseConfig(raw)) {
    if (args.length === 0) {
      continue;
    }
    values[command] = scalar(args.join("|").trim());
  }
  return values;
}

// packages/engine/src/runtime/scenes.ts
function sceneId(path2) {
  const id = path2.replace(/\\/g, "/").replace(/^(?:\.\/)?(?:game\/)?scene\//, "");
  if (!id.endsWith(".txt") || id.split("/").some((p) => !p || p === "." || p === "..") || /[:?#\0]/.test(id)) {
    throw Error("Invalid scene " + id);
  }
  return id;
}
async function readScene(source, engineParser, path2, task, directory) {
  const id = sceneId(path2);
  const file = directory ? directory + "/" + id : id;
  const raw = await source.readText("scene/" + file, task);
  if (typeof raw !== "string" || !raw.trim()) {
    throw Error("Missing scene " + file);
  }
  return engineParser.parse(raw, id, id);
}
function findLabel(scene, label) {
  return scene.sentenceList.findIndex(
    (sentence) => sentence.command === 14 && sentence.content === label
  );
}
function jump(scene, label) {
  const index = findLabel(scene, label);
  if (index < 0) {
    throw Error("Unknown label " + label);
  }
  return index;
}

// packages/engine/src/boot/loader.ts
function createLoader(options, reader) {
  let mounted = null;
  let source;
  async function initialize(task, saves, directory) {
    const provider = options.source;
    let candidate;
    let story;
    if ("mount" in provider) {
      candidate = await provider.mount(task);
      task.onCancel(() => candidate?.dispose());
      task.assertCurrent();
      story = candidate;
      task.report({ phase: "initialize", completed: 0 });
    } else {
      story = provider;
    }
    const config = options.config ?? (candidate?.has("config.txt") ? "config.txt" : void 0);
    const raw = config ? await story.readText(config, task) : "";
    task.assertCurrent();
    const defaults2 = { ...parseConfig(reader, raw), ...options.globals };
    const sourceId = "mount" in provider ? provider.gameId : void 0;
    const gameKey = options.gameKey ?? String(defaults2.Game_key ?? sourceId ?? "openvn");
    await saves.initialize(gameKey, defaults2, () => task.cancelled);
    task.assertCurrent();
    const scene = await readScene(story, reader, options.entry ?? "start.txt", task, directory);
    task.assertCurrent();
    if (candidate) {
      await options.prepareTitle?.(candidate, task);
      task.assertCurrent();
      await candidate.activate();
      task.assertCurrent();
      mounted = candidate;
    }
    source = story;
    return scene;
  }
  return {
    initialize,
    get catalog() {
      return mounted;
    },
    async read(id, directory) {
      if (!source) {
        throw Error("Story not initialized");
      }
      return readScene(source, reader, id, void 0, directory);
    },
    dispose() {
      mounted?.dispose();
      mounted = null;
      source = void 0;
    }
  };
}

// packages/engine/src/ports/storage.ts
function memoryStorage() {
  const values = /* @__PURE__ */ new Map();
  return {
    async getItem(key) {
      return values.get(key) ?? null;
    },
    async setItem(key, value) {
      values.set(key, value);
    },
    async removeItem(key) {
      values.delete(key);
    },
    async keys() {
      return [...values.keys()];
    }
  };
}

// packages/engine/src/session/immutable.ts
function copy(value) {
  return JSON.parse(JSON.stringify(value));
}
function freeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const item of Object.values(value)) {
      freeze(item);
    }
    Object.freeze(value);
  }
  return value;
}

// packages/parser/build/es/index.js
var commandType;
(function(commandType2) {
  commandType2[commandType2["say"] = 0] = "say";
  commandType2[commandType2["changeBg"] = 1] = "changeBg";
  commandType2[commandType2["changeFigure"] = 2] = "changeFigure";
  commandType2[commandType2["bgm"] = 3] = "bgm";
  commandType2[commandType2["video"] = 4] = "video";
  commandType2[commandType2["pixi"] = 5] = "pixi";
  commandType2[commandType2["pixiInit"] = 6] = "pixiInit";
  commandType2[commandType2["intro"] = 7] = "intro";
  commandType2[commandType2["miniAvatar"] = 8] = "miniAvatar";
  commandType2[commandType2["changeScene"] = 9] = "changeScene";
  commandType2[commandType2["choose"] = 10] = "choose";
  commandType2[commandType2["end"] = 11] = "end";
  commandType2[commandType2["setComplexAnimation"] = 12] = "setComplexAnimation";
  commandType2[commandType2["setFilter"] = 13] = "setFilter";
  commandType2[commandType2["label"] = 14] = "label";
  commandType2[commandType2["jumpLabel"] = 15] = "jumpLabel";
  commandType2[commandType2["chooseLabel"] = 16] = "chooseLabel";
  commandType2[commandType2["setVar"] = 17] = "setVar";
  commandType2[commandType2["if"] = 18] = "if";
  commandType2[commandType2["callScene"] = 19] = "callScene";
  commandType2[commandType2["showVars"] = 20] = "showVars";
  commandType2[commandType2["unlockCg"] = 21] = "unlockCg";
  commandType2[commandType2["unlockBgm"] = 22] = "unlockBgm";
  commandType2[commandType2["filmMode"] = 23] = "filmMode";
  commandType2[commandType2["setTextbox"] = 24] = "setTextbox";
  commandType2[commandType2["setAnimation"] = 25] = "setAnimation";
  commandType2[commandType2["playEffect"] = 26] = "playEffect";
  commandType2[commandType2["setTempAnimation"] = 27] = "setTempAnimation";
  commandType2[commandType2["comment"] = 28] = "comment";
  commandType2[commandType2["setTransform"] = 29] = "setTransform";
  commandType2[commandType2["setTransition"] = 30] = "setTransition";
  commandType2[commandType2["getUserInput"] = 31] = "getUserInput";
  commandType2[commandType2["applyStyle"] = 32] = "applyStyle";
  commandType2[commandType2["wait"] = 33] = "wait";
  commandType2[commandType2["callSteam"] = 34] = "callSteam";
  commandType2[commandType2["return"] = 35] = "return";
  commandType2[commandType2["changeFigureDiff"] = 36] = "changeFigureDiff";
  commandType2[commandType2["character"] = 37] = "character";
})(commandType || (commandType = {}));
var SCRIPT_CONFIG = [
  { scriptString: "say", scriptType: commandType.say },
  { scriptString: "changeBg", scriptType: commandType.changeBg },
  { scriptString: "changeFigure", scriptType: commandType.changeFigure },
  { scriptString: "changeFigureDiff", scriptType: commandType.changeFigureDiff },
  { scriptString: "bgm", scriptType: commandType.bgm },
  { scriptString: "playVideo", scriptType: commandType.video },
  { scriptString: "pixiPerform", scriptType: commandType.pixi },
  { scriptString: "pixiInit", scriptType: commandType.pixiInit },
  { scriptString: "intro", scriptType: commandType.intro },
  { scriptString: "miniAvatar", scriptType: commandType.miniAvatar },
  { scriptString: "changeScene", scriptType: commandType.changeScene },
  { scriptString: "choose", scriptType: commandType.choose },
  { scriptString: "end", scriptType: commandType.end },
  {
    scriptString: "setComplexAnimation",
    scriptType: commandType.setComplexAnimation
  },
  { scriptString: "setFilter", scriptType: commandType.setFilter },
  { scriptString: "label", scriptType: commandType.label },
  { scriptString: "jumpLabel", scriptType: commandType.jumpLabel },
  { scriptString: "chooseLabel", scriptType: commandType.chooseLabel },
  { scriptString: "setVar", scriptType: commandType.setVar },
  { scriptString: "if", scriptType: commandType.if },
  { scriptString: "callScene", scriptType: commandType.callScene },
  { scriptString: "showVars", scriptType: commandType.showVars },
  { scriptString: "unlockCg", scriptType: commandType.unlockCg },
  { scriptString: "unlockBgm", scriptType: commandType.unlockBgm },
  { scriptString: "filmMode", scriptType: commandType.filmMode },
  { scriptString: "setTextbox", scriptType: commandType.setTextbox },
  { scriptString: "setAnimation", scriptType: commandType.setAnimation },
  { scriptString: "playEffect", scriptType: commandType.playEffect },
  { scriptString: "setTempAnimation", scriptType: commandType.setTempAnimation },
  // comment?
  { scriptString: "setTransform", scriptType: commandType.setTransform },
  { scriptString: "setTransition", scriptType: commandType.setTransition },
  { scriptString: "getUserInput", scriptType: commandType.getUserInput },
  { scriptString: "applyStyle", scriptType: commandType.applyStyle },
  { scriptString: "wait", scriptType: commandType.wait },
  { scriptString: "callSteam", scriptType: commandType.callSteam },
  { scriptString: "return", scriptType: commandType.return },
  { scriptString: "character", scriptType: commandType.character }
];
var ADD_NEXT_ARG_LIST = [
  commandType.bgm,
  commandType.pixi,
  commandType.pixiInit,
  commandType.miniAvatar,
  commandType.label,
  commandType.if,
  commandType.setVar,
  commandType.unlockCg,
  commandType.unlockBgm,
  commandType.filmMode,
  commandType.playEffect,
  commandType.setTransition,
  commandType.applyStyle,
  commandType.callSteam
];
var fileType;
(function(fileType2) {
  fileType2[fileType2["background"] = 0] = "background";
  fileType2[fileType2["bgm"] = 1] = "bgm";
  fileType2[fileType2["figure"] = 2] = "figure";
  fileType2[fileType2["scene"] = 3] = "scene";
  fileType2[fileType2["tex"] = 4] = "tex";
  fileType2[fileType2["vocal"] = 5] = "vocal";
  fileType2[fileType2["video"] = 6] = "video";
})(fileType || (fileType = {}));
function argsParser(argsRaw, assetSetter) {
  const returnArrayList = [];
  let newArgsRaw = argsRaw.replace(/ /g, " ");
  let rawArgsList = newArgsRaw.split(" -");
  rawArgsList = rawArgsList.filter((e) => {
    return e !== "";
  });
  rawArgsList.forEach((e) => {
    const equalSignIndex = e.indexOf("=");
    let argName = e.slice(0, equalSignIndex).trim();
    let argValue = e.slice(equalSignIndex + 1).trim();
    if (equalSignIndex < 0) {
      argName = e.trim();
      argValue = void 0;
    }
    if (argName.toLowerCase().match(/.ogg|.mp3|.wav|.opus/)) {
      returnArrayList.push({
        key: "vocal",
        value: assetSetter(e, fileType.vocal)
      });
    } else if (argName === "vocal" && argValue !== void 0) {
      returnArrayList.push({
        key: argName,
        value: assetSetter(argValue, fileType.vocal)
      });
    } else if (argValue === void 0) {
      returnArrayList.push({
        key: argName,
        value: true
      });
    } else if (argValue === "true" || argValue === "false") {
      returnArrayList.push({
        key: argName,
        value: argValue === "true"
      });
    } else if (!isNaN(Number(argValue))) {
      returnArrayList.push({
        key: argName,
        value: Number(argValue)
      });
    } else {
      returnArrayList.push({
        key: argName,
        value: argValue
      });
    }
  });
  return returnArrayList;
}
function configLineParser(inputLine) {
  const options = [];
  let command;
  let newSentenceRaw = inputLine.split(";")[0];
  if (newSentenceRaw === "") {
    return {
      command: "",
      args: [],
      options: []
    };
  }
  const getCommandResult = /\s*:\s*/.exec(newSentenceRaw);
  if (getCommandResult === null) {
    command = "";
  } else {
    command = newSentenceRaw.substring(0, getCommandResult.index);
    newSentenceRaw = newSentenceRaw.substring(getCommandResult.index + 1, newSentenceRaw.length);
  }
  const getOptionsResult = / -/.exec(newSentenceRaw);
  if (getOptionsResult) {
    const optionsRaw = newSentenceRaw.substring(getOptionsResult.index, newSentenceRaw.length);
    newSentenceRaw = newSentenceRaw.substring(0, getOptionsResult.index);
    for (const e of argsParser(optionsRaw, (name, _) => {
      return name;
    })) {
      options.push(e);
    }
  }
  return {
    command,
    args: newSentenceRaw.split("|").map((e) => e.trim()).filter((e) => e !== ""),
    options
  };
}
function configParser(configText) {
  const configLines = configText.replaceAll(`\r`, "").split("\n");
  return configLines.map((e) => configLineParser(e)).filter((e) => e.command !== "");
}
var commandParser = (commandRaw, ADD_NEXT_ARG_LIST2, SCRIPT_CONFIG_MAP) => {
  let returnCommand = {
    type: commandType.say,
    additionalArgs: []
  };
  const type = getCommandType(commandRaw, ADD_NEXT_ARG_LIST2, SCRIPT_CONFIG_MAP);
  returnCommand.type = type;
  if (type === commandType.say && commandRaw !== "say") {
    returnCommand.additionalArgs.push({
      key: "speaker",
      value: commandRaw
    });
  }
  returnCommand = addNextArg(returnCommand, type, ADD_NEXT_ARG_LIST2);
  return returnCommand;
};
function getCommandType(command, ADD_NEXT_ARG_LIST2, SCRIPT_CONFIG_MAP) {
  return SCRIPT_CONFIG_MAP.get(command)?.scriptType ?? commandType.say;
}
function addNextArg(commandToParse, thisCommandType, ADD_NEXT_ARG_LIST2) {
  if (ADD_NEXT_ARG_LIST2.includes(thisCommandType)) {
    commandToParse.additionalArgs.push({
      key: "next",
      value: true
    });
  }
  return commandToParse;
}
var contentParser = (contentRaw, type, assetSetter) => {
  if (contentRaw === "none" || contentRaw === "") {
    return "";
  }
  switch (type) {
    case commandType.playEffect:
      return assetSetter(contentRaw, fileType.vocal);
    case commandType.changeBg:
      return assetSetter(contentRaw, fileType.background);
    case commandType.changeFigure:
    case commandType.changeFigureDiff:
      return assetSetter(contentRaw, fileType.figure);
    case commandType.bgm:
      return assetSetter(contentRaw, fileType.bgm);
    case commandType.callScene:
      return assetSetter(contentRaw, fileType.scene);
    case commandType.changeScene:
      return assetSetter(contentRaw, fileType.scene);
    case commandType.miniAvatar:
      return assetSetter(contentRaw, fileType.figure);
    case commandType.video:
      return assetSetter(contentRaw, fileType.video);
    case commandType.choose:
      return getChooseContent(contentRaw, assetSetter);
    case commandType.unlockBgm:
      return assetSetter(contentRaw, fileType.bgm);
    case commandType.unlockCg:
      return assetSetter(contentRaw, fileType.background);
    default:
      return contentRaw;
  }
};
function getChooseContent(contentRaw, assetSetter) {
  const chooseList = contentRaw.split(/(?<!\\)\|/);
  const chooseKeyList = [];
  const chooseValueList = [];
  for (const e of chooseList) {
    chooseKeyList.push(e.split(/(?<!\\):/)[0] ?? "");
    chooseValueList.push(e.split(/(?<!\\):/)[1] ?? "");
  }
  const parsedChooseList = chooseValueList.map((e) => {
    if (e.match(/\./)) {
      return assetSetter(e, fileType.scene);
    } else {
      return e;
    }
  });
  let ret = "";
  for (let i = 0; i < chooseKeyList.length; i++) {
    if (i !== 0) {
      ret = ret + "|";
    }
    ret = ret + `${chooseKeyList[i]}:${parsedChooseList[i]}`;
  }
  return ret;
}
var assetsScanner = (command, content, args, lineNumber) => {
  const returnAssetsList = [];
  if (command === commandType.say) {
    args.forEach((e) => {
      if (e.key === "vocal") {
        returnAssetsList.push({
          name: e.value,
          url: e.value,
          lineNumber,
          type: fileType.vocal
        });
      }
    });
  }
  if (content === "none" || content === "") {
    return returnAssetsList;
  }
  if (command === commandType.changeBg) {
    returnAssetsList.push({
      name: content,
      url: content,
      lineNumber,
      type: fileType.background
    });
  }
  if (command === commandType.changeFigure || command === commandType.changeFigureDiff) {
    returnAssetsList.push({
      name: content,
      url: content,
      lineNumber,
      type: fileType.figure
    });
  }
  if (command === commandType.miniAvatar) {
    returnAssetsList.push({
      name: content,
      url: content,
      lineNumber,
      type: fileType.figure
    });
  }
  if (command === commandType.video) {
    returnAssetsList.push({
      name: content,
      url: content,
      lineNumber,
      type: fileType.video
    });
  }
  if (command === commandType.bgm) {
    returnAssetsList.push({
      name: content,
      url: content,
      lineNumber,
      type: fileType.bgm
    });
  }
  return returnAssetsList;
};
var subSceneScanner = (command, content) => {
  const subSceneList = [];
  if (command === commandType.changeScene || command === commandType.callScene) {
    subSceneList.push(content);
  }
  if (command === commandType.choose) {
    const chooseList = content.split("|");
    const chooseValue = chooseList.map((e) => e.split(":")[1] ?? "");
    chooseValue.forEach((e) => {
      if (e.match(/\./)) {
        subSceneList.push(e);
      }
    });
  }
  return subSceneList;
};
var scriptParser = (sentenceRaw, assetSetter, ADD_NEXT_ARG_LIST2, SCRIPT_CONFIG_MAP, lineNumber = 0, collectAssets = true) => {
  let command;
  let content;
  let subScene;
  const args = [];
  let sentenceAssets;
  let parsedCommand;
  let commandRaw;
  const commentSplit = sentenceRaw.split(/(?<!\\);/);
  let newSentenceRaw = commentSplit[0];
  newSentenceRaw = newSentenceRaw.replaceAll("\\;", ";");
  const sentenceComment = commentSplit.slice(1).join(";");
  if (newSentenceRaw.trim() === "") {
    return {
      command: commandType.comment,
      commandRaw: "comment",
      content: sentenceComment.trim(),
      args: [{ key: "next", value: true }],
      sentenceAssets: [],
      subScene: [],
      inlineComment: "",
      startLine: lineNumber,
      endLine: lineNumber,
      isLineBreakHolder: false
    };
  }
  const getCommandResult = /:/.exec(newSentenceRaw);
  if (getCommandResult === null) {
    commandRaw = newSentenceRaw;
    parsedCommand = commandParser(commandRaw, ADD_NEXT_ARG_LIST2, SCRIPT_CONFIG_MAP);
    command = parsedCommand.type;
    for (const e of parsedCommand.additionalArgs) {
      if (command === commandType.say && e.key === "speaker") {
        continue;
      }
      args.push(e);
    }
  } else {
    commandRaw = newSentenceRaw.substring(0, getCommandResult.index);
    newSentenceRaw = newSentenceRaw.substring(getCommandResult.index + 1, newSentenceRaw.length);
    parsedCommand = commandParser(commandRaw, ADD_NEXT_ARG_LIST2, SCRIPT_CONFIG_MAP);
    command = parsedCommand.type;
    for (const e of parsedCommand.additionalArgs) {
      args.push(e);
    }
  }
  const getArgsResult = / -/.exec(newSentenceRaw);
  if (getArgsResult) {
    const argsRaw = newSentenceRaw.substring(getArgsResult.index, sentenceRaw.length);
    newSentenceRaw = newSentenceRaw.substring(0, getArgsResult.index);
    for (const e of argsParser(argsRaw, assetSetter)) {
      args.push(e);
    }
  }
  content = contentParser(newSentenceRaw.trim(), command, assetSetter);
  sentenceAssets = collectAssets ? assetsScanner(command, content, args, lineNumber) : [];
  subScene = collectAssets ? subSceneScanner(command, content) : [];
  return {
    command,
    commandRaw: commandRaw.trim(),
    content,
    args,
    sentenceAssets,
    subScene,
    inlineComment: sentenceComment.trim(),
    // 单行语句的行范围就是自己，多行语句的 endLine 由 sceneParser 回填
    startLine: lineNumber,
    endLine: lineNumber,
    isLineBreakHolder: false
  };
};
function sceneTextPreProcess(sceneText) {
  let lines = sceneText.replaceAll("\r", "").split("\n");
  lines = sceneTextPreProcessPassOne(lines);
  lines = sceneTextPreProcessPassTwo(lines);
  return lines.join("\n");
}
function sceneTextPreProcessPassOne(lines) {
  const processedLines = [];
  let lastLineIsMultiline = false;
  let thisLineIsMultiline = false;
  for (const line2 of lines) {
    thisLineIsMultiline = processedLines.length > 0 && canBeMultiline(line2) && !shouldNotBeMultiline(line2, lastLineIsMultiline);
    if (thisLineIsMultiline) {
      processedLines[processedLines.length - 1] += "\\";
    }
    processedLines.push(line2);
    lastLineIsMultiline = thisLineIsMultiline;
  }
  return processedLines;
}
function canBeMultiline(line2) {
  if (!line2.startsWith(" ")) {
    return false;
  }
  const trimmedLine = line2.trimStart();
  return trimmedLine.startsWith("|") || trimmedLine.startsWith("-");
}
function shouldNotBeMultiline(line2, lastLineIsMultiline) {
  if (!lastLineIsMultiline && isEmptyLine(line2)) {
    return true;
  }
  if (line2.indexOf("-concat") !== -1) {
    return true;
  }
  return false;
}
function isEmptyLine(line2) {
  return line2.trim() === "";
}
function sceneTextPreProcessPassTwo(lines) {
  const processedLines = [];
  let currentMultilineContent = null;
  let placeHolderLines = [];
  function concat(line2) {
    let trimmed = line2.trim();
    if (trimmed.startsWith("-")) {
      trimmed = " " + trimmed;
    }
    currentMultilineContent = currentMultilineContent + trimmed;
    placeHolderLines.push(OPENVN_LINE_BREAK_MARK + line2);
  }
  function flushMultiline() {
    processedLines.push(currentMultilineContent, ...placeHolderLines);
    placeHolderLines = [];
    currentMultilineContent = null;
  }
  for (const line2 of lines) {
    if (line2.endsWith("\\")) {
      const trueLine = line2.slice(0, -1);
      if (currentMultilineContent === null) {
        currentMultilineContent = trueLine;
      } else {
        concat(trueLine);
      }
      continue;
    }
    if (currentMultilineContent !== null) {
      concat(line2);
      flushMultiline();
      continue;
    }
    processedLines.push(line2);
  }
  if (currentMultilineContent !== null) {
    flushMultiline();
  }
  return processedLines;
}
var OPENVN_LINE_BREAK_MARK = ";_OPENVN_LINE_BREAK_";
function isLineBreakPlaceholder(processedLine) {
  return processedLine.startsWith(OPENVN_LINE_BREAK_MARK);
}
var sceneParser = (rawScene, sceneName, sceneUrl, assetsPrefetcher, assetSetter, ADD_NEXT_ARG_LIST2, SCRIPT_CONFIG_MAP) => {
  const collectAssets = assetsPrefetcher !== void 0;
  const rawSentenceList = sceneTextPreProcess(rawScene).split("\n");
  const rawSentenceListWithoutEmpty = rawSentenceList;
  let assetsList = [];
  let subSceneList = [];
  const sentenceList = rawSentenceListWithoutEmpty.map((sentence, index) => {
    const returnSentence = scriptParser(sentence, assetSetter, ADD_NEXT_ARG_LIST2, SCRIPT_CONFIG_MAP, index, collectAssets);
    if (!collectAssets) {
      return returnSentence;
    }
    for (const asset of returnSentence.sentenceAssets) {
      assetsList.push(asset);
    }
    for (const subScene of returnSentence.subScene) {
      subSceneList.push(subScene);
    }
    return returnSentence;
  });
  markMultilineRanges(sentenceList, rawSentenceList);
  if (collectAssets) {
    assetsList = deduplicateAssets(assetsList);
    assetsPrefetcher(assetsList);
  }
  return {
    sceneName,
    sceneUrl,
    sentenceList,
    assetsList,
    subSceneList
    // 子场景列表
  };
};
var markMultilineRanges = (sentenceList, processedLines) => {
  let headIndex = -1;
  for (let index = 0; index < sentenceList.length; index++) {
    if (!isLineBreakPlaceholder(processedLines[index])) {
      headIndex = index;
      continue;
    }
    sentenceList[index].isLineBreakHolder = true;
    if (headIndex >= 0) {
      sentenceList[headIndex].endLine = index;
    }
  }
};
var deduplicateAssets = (assetsList) => {
  const seenAssets = /* @__PURE__ */ new Set();
  return assetsList.filter((asset) => {
    if (!asset || typeof asset.url !== "string" || asset.url === "") {
      return false;
    }
    const assetKey = `${asset.type}:${asset.url}`;
    if (seenAssets.has(assetKey)) {
      return false;
    }
    seenAssets.add(assetKey);
    return true;
  });
};
function scss2cssinjsParser(scssString) {
  const [classNameStyles, others] = parseCSS(scssString);
  return {
    classNameStyles,
    others
  };
}
function parseCSS(css) {
  const result = {};
  let specialRules = "";
  let matches;
  const classRegex = /\.([^{\s]+)\s*{((?:[^{}]*|{[^}]*})*)}/g;
  const specialRegex = /(@[^{]+{\s*(?:[^{}]*{[^}]*}[^{}]*)+\s*})/g;
  while ((matches = classRegex.exec(css)) !== null) {
    const key = matches[1];
    const value = matches[2].trim().replace(/\s*;\s*/g, ";\n");
    result[key] = value;
  }
  while ((matches = specialRegex.exec(css)) !== null) {
    specialRules += matches[1].trim() + "\n";
  }
  return [result, specialRules.trim()];
}
var SceneParser = class {
  assetsPrefetcher;
  assetSetter;
  ADD_NEXT_ARG_LIST;
  SCRIPT_CONFIG_MAP;
  /**
   * @param assetsPrefetcher 资源预取回调。省略时不收集资源：`sentenceAssets`、`subScene`、
   * `assetsList`、`subSceneList` 均为空数组，适用于只需要语句结构的调用方（编辑器语法解析等）。
   */
  constructor(assetsPrefetcher, assetSetter, ADD_NEXT_ARG_LIST2, SCRIPT_CONFIG_INPUT) {
    this.assetsPrefetcher = assetsPrefetcher;
    this.assetSetter = assetSetter;
    this.ADD_NEXT_ARG_LIST = ADD_NEXT_ARG_LIST2;
    if (Array.isArray(SCRIPT_CONFIG_INPUT)) {
      this.SCRIPT_CONFIG_MAP = /* @__PURE__ */ new Map();
      SCRIPT_CONFIG_INPUT.forEach((config) => {
        this.SCRIPT_CONFIG_MAP.set(config.scriptString, config);
      });
    } else {
      this.SCRIPT_CONFIG_MAP = SCRIPT_CONFIG_INPUT;
    }
  }
  /**
   * 解析场景
   * @param rawScene 原始场景
   * @param sceneName 场景名称
   * @param sceneUrl 场景url
   * @return 解析后的场景
   */
  parse(rawScene, sceneName, sceneUrl) {
    return sceneParser(rawScene, sceneName, sceneUrl, this.assetsPrefetcher, this.assetSetter, this.ADD_NEXT_ARG_LIST, this.SCRIPT_CONFIG_MAP);
  }
  parseConfig(configText) {
    return configParser(configText);
  }
  stringifyConfig(config) {
    return config.reduce((previousValue, curr) => previousValue + `${curr.command}:${curr.args.join("|")}${curr.options.length <= 0 ? "" : curr.options.reduce((p, c) => p + " -" + c.key + "=" + c.value, "")};
`, "");
  }
  parseScssToOpenVNStyleObj(scssString) {
    return scss2cssinjsParser(scssString);
  }
};

// packages/engine/src/runtime/definitions.js
var definitions = (
  /** @type {const} */
  [
    { scriptType: 0, scriptString: "say", next: false },
    { scriptType: 1, scriptString: "changeBg", next: false },
    { scriptType: 2, scriptString: "changeFigure", next: false },
    { scriptType: 3, scriptString: "bgm", next: true },
    { scriptType: 4, scriptString: "playVideo", next: false },
    { scriptType: 5, scriptString: "pixiPerform", next: true },
    { scriptType: 6, scriptString: "pixiInit", next: true },
    { scriptType: 7, scriptString: "intro", next: false },
    { scriptType: 8, scriptString: "miniAvatar", next: true },
    { scriptType: 9, scriptString: "changeScene", next: false },
    { scriptType: 10, scriptString: "choose", next: false },
    { scriptType: 11, scriptString: "end", next: false },
    { scriptType: 12, scriptString: "setComplexAnimation", next: false },
    { scriptType: 13, scriptString: "setFilter", next: false },
    { scriptType: 14, scriptString: "label", next: true },
    { scriptType: 15, scriptString: "jumpLabel", next: false },
    { scriptType: 17, scriptString: "setVar", next: true },
    { scriptType: 19, scriptString: "callScene", next: false },
    { scriptType: 20, scriptString: "showVars", next: false },
    { scriptType: 21, scriptString: "unlockCg", next: true },
    { scriptType: 22, scriptString: "unlockBgm", next: true },
    { scriptType: 23, scriptString: "filmMode", next: true },
    { scriptType: 24, scriptString: "setTextbox", next: false },
    { scriptType: 25, scriptString: "setAnimation", next: false },
    { scriptType: 26, scriptString: "playEffect", next: true },
    { scriptType: 27, scriptString: "setTempAnimation", next: false },
    { scriptType: 28, scriptString: "__commment", next: true },
    { scriptType: 29, scriptString: "setTransform", next: false },
    { scriptType: 30, scriptString: "setTransition", next: true },
    { scriptType: 31, scriptString: "getUserInput", next: false },
    { scriptType: 32, scriptString: "applyStyle", next: true },
    { scriptType: 33, scriptString: "wait", next: false },
    { scriptType: 34, scriptString: "callSteam", next: true },
    { scriptType: 35, scriptString: "return", next: false },
    { scriptType: 36, scriptString: "changeFigureDiff", next: false },
    { scriptType: 37, scriptString: "character", next: false }
  ]
);

// packages/engine/src/runtime/commands.ts
var names = /* @__PURE__ */ new Map();
var continuous = [];
for (const definition of definitions) {
  const { scriptType, scriptString, next } = definition;
  if (scriptString !== "__commment") {
    const entry = SCRIPT_CONFIG.find((item) => item.scriptType === scriptType);
    if (entry?.scriptString !== scriptString || next !== ADD_NEXT_ARG_LIST.includes(scriptType)) {
      throw Error("Parser mismatch: " + scriptString);
    }
  }
  names.set(scriptType, scriptString);
  if (next) {
    continuous.push(scriptType);
  }
}
var commands = Object.freeze(definitions.map((row) => Object.freeze(row)));
function parser() {
  const folders = ["background", "bgm", "figure", "", "tex", "vocal", "video"];
  return new SceneParser(
    void 0,
    (name, type) => {
      const folder = folders[type];
      if (!folder || !name || name.startsWith(folder + "/")) {
        return name;
      }
      return folder + "/" + name;
    },
    [...continuous],
    [...commands]
  );
}
function commandName(id) {
  const name = names.get(id);
  if (!name) {
    throw Error("Unknown command " + id);
  }
  return name;
}

// packages/engine/src/stage/state.ts
function emptyStage() {
  return {
    GameVar: {},
    showText: "",
    currentDialogSegments: [],
    showName: "",
    bgName: "",
    bgm: { src: "", volume: 100, enter: 0 },
    miniAvatar: "",
    isDisableTextbox: false,
    enableFilm: "",
    layers: {}
  };
}
function layerTarget(args) {
  const explicit = args.target ?? args.id ?? args.figureId;
  if (explicit !== void 0) {
    return String(explicit);
  }
  if (args.left) {
    return "left";
  }
  if (args.right) {
    return "right";
  }
  return "center";
}
function applyStage(stage, intent) {
  const { args, command, content } = intent;
  const target = layerTarget(args);
  let key = command;
  switch (command) {
    case "changeBg":
      stage.bgName = content;
      break;
    case "bgm":
      stage.bgm = {
        src: content,
        volume: Number(args.volume ?? 100),
        enter: Number(args.enter ?? 0)
      };
      break;
    case "filmMode":
      stage.enableFilm = content;
      break;
    case "setTextbox":
      stage.isDisableTextbox = content === "hide";
      break;
    case "miniAvatar":
      stage.miniAvatar = content;
      break;
    case "changeFigure":
    case "changeFigureDiff":
      key = "figure:" + target;
      break;
    case "character":
      key = "character:" + target;
      break;
    case "setFilter":
    case "setTransition":
    case "setTransform":
    case "setAnimation":
    case "setComplexAnimation":
    case "setTempAnimation":
    case "applyStyle":
      key += ":" + target;
      break;
    case "pixiInit":
      for (const name of Object.keys(stage.layers)) {
        if (name.startsWith("pixi:")) {
          delete stage.layers[name];
        }
      }
      break;
    case "pixiPerform":
      key = "pixi:" + String(args.id ?? content);
      break;
    default:
      return;
  }
  if (!content && key.startsWith("figure:")) {
    delete stage.layers[key];
  } else {
    stage.layers[key] = intent;
  }
}

// packages/engine/src/storage/codec.ts
var SaveError = class extends Error {
  constructor(code, detail) {
    super(code + ": " + detail);
    this.code = code;
  }
};
function invalid(field) {
  throw new SaveError("INVALID_SAVE", field);
}
function record(value) {
  if (!value || Array.isArray(value) || typeof value !== "object") {
    invalid("object");
  }
  return value;
}
function string(value) {
  if (typeof value !== "string") {
    invalid("string");
  }
  return value;
}
function line(value) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    invalid("line");
  }
  return value;
}
function primitive(value) {
  return typeof value === "string" || typeof value === "boolean" || Number.isFinite(value);
}
function variables(value) {
  const values = record(value ?? {});
  for (const item of Object.values(values)) {
    if (primitive(item)) {
      continue;
    }
    if (!Array.isArray(item) || !item.every(primitive)) {
      invalid("variables");
    }
  }
  return copy(values);
}
function readPosition(value) {
  const data = record(value);
  const sceneName = sceneId(string(data.sceneUrl || data.sceneName));
  const stack = data.sceneStack ?? [];
  if (!Array.isArray(stack) || stack.length > 64) {
    invalid("sceneStack");
  }
  const sceneStack = stack.map((item) => {
    const frame = record(item);
    const id = sceneId(string(frame.sceneUrl || frame.sceneName));
    const entry = {
      sceneName: id,
      sceneUrl: id,
      continueLine: line(frame.continueLine),
      locals: variables(frame.locals)
    };
    if (frame.writeReturnTo !== void 0) {
      entry.writeReturnTo = string(frame.writeReturnTo);
    }
    return entry;
  });
  return {
    sceneName,
    sceneUrl: sceneName,
    currentSentenceId: line(data.currentSentenceId),
    currentLocals: variables(data.currentLocals),
    sceneStack
  };
}
function readIntent(value) {
  const item = record(value);
  const command = commands.find((row) => row.scriptString === item.command)?.scriptString;
  if (!command) {
    invalid("command");
  }
  const args = record(item.args);
  if (!Object.values(args).every(primitive)) {
    invalid("arguments");
  }
  return { command, content: string(item.content), args: copy(args) };
}
function resource(value) {
  const id = string(value ?? "");
  if (id.startsWith("blob:")) {
    invalid("temporary URL");
  }
  return id.replace(/^\.\/game\//, "");
}
function readStage(value) {
  const source = record(value);
  const stage = emptyStage();
  stage.GameVar = variables(source.GameVar);
  stage.showText = string(source.showText ?? "");
  if (source.dialogSource !== void 0) {
    const origin = record(source.dialogSource);
    if (!Array.isArray(origin.lines)) invalid("dialogSource.lines");
    stage.dialogSource = {
      scene: sceneId(string(origin.scene)),
      language: string(origin.language),
      lines: origin.lines.map(line),
      speaker: origin.speaker === void 0 ? void 0 : line(origin.speaker)
    };
  }
  stage.showName = string(source.showName ?? "");
  stage.bgName = resource(source.bgName);
  stage.miniAvatar = resource(source.miniAvatar);
  stage.enableFilm = string(source.enableFilm ?? "");
  stage.isDisableTextbox = source.isDisableTextbox === true;
  if (source.bgm) {
    const bgm = record(source.bgm);
    stage.bgm = {
      src: resource(bgm.src),
      volume: Number(bgm.volume ?? 100),
      enter: Number(bgm.enter ?? 0)
    };
    if (!Number.isFinite(stage.bgm.volume) || !Number.isFinite(stage.bgm.enter)) {
      invalid("bgm");
    }
  }
  const segments = source.currentDialogSegments;
  const previous = string(source.currentConcatDialogPrev ?? "");
  if (Array.isArray(segments) && segments.every((item) => typeof item === "string") && segments.join("") === stage.showText) {
    stage.currentDialogSegments = [...segments];
  } else if (previous && stage.showText.startsWith(previous)) {
    stage.currentDialogSegments = [previous, stage.showText.slice(previous.length)];
  } else if (stage.showText) {
    stage.currentDialogSegments = [stage.showText];
  }
  stage.layers = Object.fromEntries(
    Object.entries(record(source.layers ?? {})).map(([key, item]) => [key, readIntent(item)])
  );
  for (const [field, target] of [
    ["figName", "center"],
    ["figNameLeft", "left"],
    ["figNameRight", "right"]
  ]) {
    if (source[field]) {
      stage.layers["figure:" + target] = {
        command: "changeFigure",
        content: resource(source[field]),
        args: { target }
      };
    }
  }
  return stage;
}
var resumable = /* @__PURE__ */ new Set(["say", "wait", "playVideo", "intro"]);
function legacyPerformance(value) {
  if (!Array.isArray(value)) {
    return void 0;
  }
  for (const entry of [...value].reverse()) {
    const script = record(record(entry).script);
    const command = commands.find((row) => row.scriptType === script.command)?.scriptString;
    if (!command || !resumable.has(command)) {
      continue;
    }
    const args = /* @__PURE__ */ Object.create(null);
    if (Array.isArray(script.args)) {
      for (const item of script.args) {
        const arg = record(item);
        args[string(arg.key)] = arg.value;
      }
    }
    const content = command === "playVideo" ? resource(script.content) : string(script.content);
    return readIntent({ command, content, args });
  }
}
function readCheckpoint(value) {
  const raw = record(value);
  const parsed = {
    nowStageState: readStage(raw.nowStageState ?? raw.currentStageState),
    sceneData: readPosition(raw.sceneData ?? raw.saveScene)
  };
  if (raw.waiting !== void 0) {
    if (raw.waiting !== "choose" && raw.waiting !== "getUserInput") {
      invalid("waiting");
    }
    parsed.waiting = raw.waiting;
  }
  if (raw.resume) {
    const intent = readIntent(raw.resume);
    if (!resumable.has(intent.command)) {
      invalid("resume");
    }
    parsed.resume = intent;
  } else if (!parsed.waiting) {
    const stage = record(raw.nowStageState ?? raw.currentStageState);
    const resume = legacyPerformance(stage.PerformList);
    if (resume) {
      parsed.resume = resume;
    }
  }
  return parsed;
}
function rejectTemporaryUrls(value) {
  if (typeof value === "string" && value.startsWith("blob:")) {
    invalid("temporary URL");
  }
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) {
      rejectTemporaryUrls(child);
    }
  }
}
function decodeSave(value) {
  const raw = record(value);
  if (raw.version !== void 0 && raw.version !== 1) {
    invalid("version");
  }
  const backlog = raw.backlog ?? [];
  if (!Array.isArray(backlog)) {
    invalid("backlog");
  }
  return {
    ...readCheckpoint(raw),
    version: 1,
    index: Number(raw.index ?? -1),
    saveTime: string(raw.saveTime ?? ""),
    previewImage: string(raw.previewImage ?? ""),
    backlog: backlog.map(readCheckpoint)
  };
}

// packages/engine/src/storage/player.ts
function playerData(value, defaults2) {
  const saved = copy(record(value ?? {}));
  const managed = Array.isArray(saved.scriptManagedGlobalVar) ? saved.scriptManagedGlobalVar.filter((key) => typeof key === "string") : [];
  const globals = variables(saved.globalGameVar);
  for (const [key, defaultValue] of Object.entries(defaults2)) {
    if (!managed.includes(key)) {
      globals[key] = defaultValue;
    }
  }
  const gallery = record(saved.appreciationData ?? {});
  return {
    ...saved,
    globalGameVar: globals,
    scriptManagedGlobalVar: managed,
    optionData: record(saved.optionData ?? {}),
    appreciationData: {
      cg: Array.isArray(gallery.cg) ? gallery.cg : [],
      bgm: Array.isArray(gallery.bgm) ? gallery.bgm : []
    },
    readHistory: record(saved.readHistory ?? {})
  };
}
function unlockArtwork(player, intent) {
  const { command, content, args } = intent;
  const list = command === "unlockBgm" || command === "bgm" ? player.appreciationData.bgm : player.appreciationData.cg;
  const name = String(args.unlockname ?? args.name ?? content);
  if (!content || list.some((item) => item.url === content && item.name === name)) {
    return false;
  }
  list.push({ name, url: content, series: String(args.series ?? "default") });
  return true;
}
var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function updateReadHistory(player, scene, index, length) {
  const encoded = String(player.readHistory[scene] ?? "");
  const bytes2 = new Uint8Array(
    Math.max(Math.ceil(length / 8), Math.floor(encoded.replace(/=+$/, "").length * 6 / 8))
  );
  let buffer = 0;
  let bits = 0;
  let offset = 0;
  for (const char of encoded) {
    const digit = alphabet.indexOf(char);
    if (digit < 0) {
      break;
    }
    buffer = buffer << 6 | digit;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes2[offset++] = buffer >> bits;
    }
  }
  const mask = 1 << index % 8;
  if (bytes2[index >> 3] & mask) {
    return false;
  }
  bytes2[index >> 3] |= mask;
  let result = "";
  for (let i = 0; i < bytes2.length; i += 3) {
    const value = bytes2[i] << 16 | bytes2[i + 1] << 8 | bytes2[i + 2];
    result += alphabet[value >> 18];
    result += alphabet[value >> 12 & 63];
    result += i + 1 < bytes2.length ? alphabet[value >> 6 & 63] : "=";
    result += i + 2 < bytes2.length ? alphabet[value & 63] : "=";
  }
  player.readHistory[scene] = result;
  return true;
}

// packages/engine/src/storage/keys.ts
var SaveKeys = class {
  constructor(gameKey) {
    this.gameKey = gameKey;
    if (!gameKey.trim()) {
      throw Error("Game_key is required");
    }
  }
  slot(index) {
    if (!Number.isSafeInteger(index) || index < 0) {
      throw Error("Invalid slot");
    }
    return this.gameKey + "-saves" + index;
  }
  index(key) {
    const prefix = this.gameKey + "-saves";
    if (!key.startsWith(prefix)) {
      return null;
    }
    const suffix = key.slice(prefix.length);
    if (!/^(0|[1-9]\d*)$/.test(suffix)) {
      return null;
    }
    const index = Number(suffix);
    return Number.isSafeInteger(index) ? index : null;
  }
  get quick() {
    return this.gameKey + "-saves-fast";
  }
  get progress() {
    return this.gameKey + "-flowchart";
  }
  node(id) {
    return this.progress + "-" + id;
  }
};

// packages/engine/src/storage/repository.ts
var Repository = class {
  constructor(gameKey, driver, life, thumbnail) {
    this.driver = driver;
    this.life = life;
    this.thumbnail = thumbnail;
    this.keys = new SaveKeys(gameKey);
  }
  async write(key, value) {
    rejectTemporaryUrls(value);
    try {
      await this.driver.setItem(key, value);
    } catch (error) {
      throw new SaveError("WRITE_FAILED", String(error));
    }
  }
  persistPlayer(player) {
    const snapshot = copy(player);
    return this.life.enqueueWrite(() => this.write(this.keys.gameKey, snapshot));
  }
  save(key, data, capture2) {
    return this.life.enqueueWrite(async () => {
      if (capture2 && this.thumbnail) {
        try {
          const image = await this.thumbnail();
          if (!image.startsWith("blob:")) {
            data.previewImage = image;
          }
        } catch {
          data.previewImage = "";
        }
      }
      await this.write(key, data);
    });
  }
  async load(key) {
    return decodeSave(await this.driver.getItem(key));
  }
  async list() {
    const summaries = [];
    for (const key of await this.driver.keys()) {
      const slot = this.keys.index(key);
      if (slot === null) {
        continue;
      }
      const raw = await this.driver.getItem(key);
      if (raw == null) {
        continue;
      }
      const save = decodeSave(raw);
      summaries.push({
        slot,
        sceneId: save.sceneData.sceneName,
        text: save.nowStageState.showText,
        saveTime: save.saveTime,
        previewImage: save.previewImage
      });
    }
    return summaries.sort((left, right) => left.slot - right.slot);
  }
  removeQuick() {
    return this.life.enqueueWrite(() => this.driver.removeItem(this.keys.quick));
  }
  clearSlots() {
    return this.life.enqueueWrite(async () => {
      for (const key of await this.driver.keys()) {
        if (this.keys.index(key) !== null) {
          await this.driver.removeItem(key);
        }
      }
    });
  }
  async unlocked() {
    const keys = await this.driver.getItem(this.keys.progress);
    if (!Array.isArray(keys)) {
      return [];
    }
    return keys.filter((key) => typeof key === "string");
  }
  saveNode(id, data) {
    return this.life.enqueueWrite(async () => {
      const unlocked = new Set(await this.unlocked());
      await this.write(this.keys.node(id), data);
      unlocked.add(id);
      await this.write(this.keys.progress, [...unlocked]);
    });
  }
};

// packages/engine/src/storage/saves.ts
var Saves = class {
  constructor(options, life, runtime) {
    this.options = options;
    this.life = life;
    this.runtime = runtime;
    this.backlog = [];
    this.generation = 0;
    this.backgroundWrite = Promise.resolve();
    this.player = playerData(null, {});
    this.actions = {
      save: async (slot) => {
        const store = this.requireReady();
        await store.save(store.keys.slot(slot), this.snapshot(slot), true);
      },
      load: (slot) => this.restore(() => this.repository.load(this.repository.keys.slot(slot))),
      quickSave: async () => {
        const store = this.requireReady();
        await store.save(store.keys.quick, this.snapshot(), false);
      },
      quickLoad: () => this.restore(() => this.repository.load(this.repository.keys.quick)),
      clearQuickSave: async () => this.requireReady().removeQuick(),
      clearSaves: async () => this.requireReady().clearSlots(),
      listSaves: async () => this.requireReady().list(),
      saveNode: async (chart, node) => this.requireReady().saveNode(chart + "-" + node, this.snapshot()),
      loadNode: (chart, node) => this.restore(async () => {
        const id = chart + "-" + node;
        const unlocked = await this.repository.unlocked();
        if (!unlocked.includes(id)) {
          throw new SaveError("INVALID_SAVE", "locked node");
        }
        return this.repository.load(this.repository.keys.node(id));
      }),
      unlockedNodes: async () => this.requireReady().unlocked(),
      getBacklog: () => freeze(copy(this.backlog)),
      rewind: (index) => this.restore(async () => {
        const checkpoint = this.backlog[index];
        if (!checkpoint) {
          throw new SaveError("INVALID_SAVE", "backlog index");
        }
        return {
          ...copy(checkpoint),
          version: 1,
          index: -1,
          saveTime: "",
          previewImage: "",
          backlog: this.backlog.slice(0, index + 1)
        };
      }),
      getPlayerData: () => freeze(copy(this.player)),
      updateOptions: async (values) => {
        const repository = this.requireReady();
        const player = copy(this.player);
        Object.assign(player.optionData, copy(values));
        await repository.persistPlayer(player);
        if (!this.life.disposed) {
          this.player.optionData = player.optionData;
          this.options.onOptionsChanged?.();
        }
      }
    };
    this.storage = options.storage ?? memoryStorage();
  }
  async initialize(key, defaults2, cancelled) {
    const repository = new Repository(key, this.storage, this.life, this.options.thumbnail);
    const saved = await this.storage.getItem(key);
    if (cancelled()) {
      return;
    }
    this.repository = repository;
    this.player = playerData(saved, defaults2);
  }
  requireReady() {
    if (!this.runtime.ready()) {
      throw new SaveError("NOT_READY", "session");
    }
    return this.repository;
  }
  snapshot(index = -1) {
    if (!this.runtime.canSave()) {
      throw new SaveError("SCENE_BUSY", "cannot save this frame");
    }
    return {
      ...this.runtime.capture(),
      version: 1,
      index,
      saveTime: (/* @__PURE__ */ new Date()).toISOString(),
      previewImage: "",
      backlog: copy(this.backlog)
    };
  }
  track(write) {
    this.backgroundWrite = write.catch((error) => this.options.onStorageError?.(error));
  }
  flush() {
    return this.backgroundWrite;
  }
  persistPlayer() {
    this.track(this.repository.persistPlayer(this.player));
  }
  get backlogLength() {
    return this.backlog.length;
  }
  remember(checkpoint) {
    this.backlog.push(checkpoint);
    if (this.backlog.length > 200) {
      this.backlog.shift();
    }
  }
  unlockScene(scene) {
    for (const entry of this.options.flowchart ?? []) {
      if (entry.scene !== scene) {
        continue;
      }
      const key = entry.chart + "-" + entry.node;
      this.track(this.repository.saveNode(key, this.snapshot()));
    }
  }
  async restore(load) {
    this.requireReady();
    const ticket = ++this.generation;
    const valid = () => !this.life.disposed && ticket === this.generation;
    try {
      const save = await load();
      if (!valid()) {
        return;
      }
      let scene;
      let language;
      do {
        language = this.runtime.language();
        scene = await this.runtime.prepare(save.sceneData.sceneName);
      } while (valid() && language !== this.runtime.language());
      if (!valid()) {
        return;
      }
      const previous = this.backlog;
      this.backlog = save.backlog;
      try {
        this.runtime.restore(save, scene);
      } catch (error) {
        this.backlog = previous;
        throw error;
      }
    } catch (error) {
      if (valid()) {
        throw error;
      }
    }
  }
};

// packages/engine/src/runtime/choices.ts
function choices(content, scope) {
  return content.split(/(?<!\\)\|/).flatMap((part, index) => {
    const arrow = part.indexOf("->");
    const prefix = arrow < 0 ? "" : part.slice(0, arrow);
    const [label, destination] = part.slice(arrow < 0 ? 0 : arrow + 2).split(/(?<!\\):/);
    if (!destination?.trim()) {
      throw Error("Missing choice destination");
    }
    const show = prefix.match(/\((.*)\)/)?.[1];
    const enabled = prefix.match(/\[(.*)\]/)?.[1];
    if (show && !evaluate(show, scope, true)) {
      return [];
    }
    return [
      {
        id: String(index + 1),
        text: label.trim().replace(/\\([:|])/g, "$1"),
        disabled: !!enabled && !evaluate(enabled, scope, true),
        target: destination.trim()
      }
    ];
  });
}
function choiceView(requestId, content, args, scope) {
  const options = choices(content, scope).map(
    ({ id, text, disabled }) => Object.freeze({ id, text, disabled })
  );
  return Object.freeze({
    requestId,
    label: String(args.label ?? ""),
    options: Object.freeze(options)
  });
}
function inputView(requestId, args) {
  return Object.freeze({
    requestId,
    title: String(args.title ?? "Please Input"),
    buttonText: String(args.buttonText ?? "OK"),
    defaultValue: String(args.defaultValue ?? ""),
    ruleText: String(args.ruleText ?? "")
  });
}

// packages/engine/src/storage/restore.ts
function restoredRequest(checkpoint, scene, globals) {
  const { currentSentenceId, currentLocals } = checkpoint.sceneData;
  if (currentSentenceId > scene.sentenceList.length) {
    throw new SaveError("INVALID_SAVE", "statement outside scene");
  }
  const previous = scene.sentenceList[currentSentenceId - 1];
  let command;
  if (previous?.command === 10) {
    command = "choose";
  }
  if (previous?.command === 31) {
    command = "getUserInput";
  }
  if (checkpoint.waiting && checkpoint.waiting !== command) {
    throw new SaveError("INVALID_SAVE", "request no longer matches script");
  }
  if (!command) {
    return null;
  }
  const scope = { ...globals, ...checkpoint.nowStageState.GameVar, ...currentLocals };
  const { args, content } = resolve(previous, scope);
  if (command === "choose") {
    choices(content, scope);
  }
  return { command, content, args };
}
function restoreIntents(checkpoint) {
  const intents = [];
  const { bgm } = checkpoint.nowStageState;
  if (bgm.src) {
    intents.push({ command: "bgm", content: bgm.src, args: { volume: bgm.volume, enter: 0 } });
  }
  if (checkpoint.resume) {
    intents.push(checkpoint.resume);
  }
  return intents;
}

// packages/engine/src/runtime/execute.ts
function resolveIntent(sentence, variables2) {
  if (sentence.isLineBreakHolder) {
    return null;
  }
  const { content, args } = resolve(sentence, variables2);
  if (args.when !== void 0 && !evaluate(String(args.when), variables2, true)) {
    return null;
  }
  return freeze({ command: commandName(sentence.command), content, args });
}
function recordProgress(player, scene, line2, intent) {
  const newlyRead = updateReadHistory(player, scene.sceneName, line2, scene.sentenceList.length);
  const { command, args } = intent;
  if (command === "unlockBgm" || command === "unlockCg" || args.unlockname) {
    const unlocked = unlockArtwork(player, intent);
    return newlyRead || unlocked;
  }
  return newlyRead;
}
function assignVariable(intent, variables2, scope) {
  const { content, args } = intent;
  const separator = content.indexOf("=");
  const key = content.slice(0, separator).trim();
  if (separator < 1 || !key) {
    throw Error("Expected variable assignment");
  }
  const value = evaluate(content.slice(separator + 1), variables2);
  if (args.global) {
    const managed = scope.player.scriptManagedGlobalVar;
    if (!managed.includes(key)) {
      managed.push(key);
    }
    scope.player.globalGameVar[key] = value;
  } else if (args.local) {
    scope.locals[key] = value;
  } else {
    scope.game[key] = value;
  }
}
function callArguments(intent) {
  const locals = {};
  for (const [key, value] of Object.entries(intent.args)) {
    locals[key] = scalar(value);
  }
  const { writeReturnTo } = intent.args;
  return { locals, target: typeof writeReturnTo === "string" ? writeReturnTo : void 0 };
}

// packages/engine/src/storage/capture.ts
function capture(manager, stage, waiting, active) {
  const data = manager.sceneData;
  const sceneName = data.currentScene.sceneName;
  const checkpoint = {
    nowStageState: copy(stage),
    sceneData: {
      sceneName,
      sceneUrl: sceneName,
      currentSentenceId: data.currentSentenceId,
      currentLocals: copy(data.currentLocals),
      sceneStack: copy(data.sceneStack)
    }
  };
  if (waiting?.command === "choose" || waiting?.command === "getUserInput") {
    checkpoint.waiting = waiting.command;
  } else if (active && ["wait", "playVideo", "intro", "say"].includes(active.command)) {
    checkpoint.resume = copy(active);
  }
  return checkpoint;
}

// packages/engine/src/runtime/transfer.ts
var SceneTransfer = class {
  constructor(life, read, notify) {
    this.life = life;
    this.read = read;
    this.notify = notify;
    this.generation = 0;
    this.current = Promise.resolve();
    this.busy = false;
  }
  invalidate() {
    this.generation++;
    this.busy = false;
    this.repeat = void 0;
    this.current = Promise.resolve();
  }
  begin(path2, commit) {
    const load = async () => {
      const ticket = ++this.generation;
      const valid = () => !this.life.disposed && ticket === this.generation;
      this.busy = true;
      this.repeat = void 0;
      this.notify(true, null);
      let next;
      try {
        next = await this.read(path2);
      } catch (error) {
        if (!valid()) {
          return;
        }
        this.busy = false;
        this.repeat = load;
        this.notify(false, String(error));
        return;
      }
      if (!valid()) {
        return;
      }
      this.busy = false;
      commit(next);
    };
    this.current = load();
  }
  async retry() {
    if (!this.repeat || this.life.disposed) {
      return;
    }
    this.current = this.repeat();
    await this.idle();
  }
  async idle() {
    let previous;
    do {
      previous = this.current;
      await previous;
    } while (previous !== this.current);
  }
};

// packages/engine/src/ports/clock.ts
var platformClock = {
  after(callback, delay) {
    const host = globalThis;
    const id = host.setTimeout(callback, delay);
    return () => host.clearTimeout(id);
  },
  every(callback, interval) {
    const host = globalThis;
    const id = host.setInterval(callback, interval);
    return () => host.clearInterval(id);
  }
};

// packages/engine/src/stage/commit.ts
function present(options, performs, stage, intents, restoring = false) {
  options.stage?.commit(stage, restoring);
  performs.start(intents);
  options.stage?.applyEffects?.();
  performs.afterCommit();
}

// packages/engine/src/stage/dialog.ts
function updateDialog(stage, intent, variables2, origin) {
  const { args, content, command } = intent;
  const text = command === "say" ? content : JSON.stringify(variables2);
  const segments = args.concat ? [...stage.currentDialogSegments, text] : [text];
  if (origin && command === "say") {
    const { scene, language, line: line2 } = origin;
    const previous = stage.dialogSource?.scene === scene ? stage.dialogSource : void 0;
    const lines = args.concat ? [...previous?.lines ?? [], line2] : [line2];
    const speaker = args.clear || args.speaker !== void 0 ? line2 : previous?.speaker;
    stage.dialogSource = { scene, language, lines, speaker };
  } else {
    delete stage.dialogSource;
  }
  stage.currentDialogSegments = segments;
  stage.showText = segments.join("");
  if (command === "showVars") {
    stage.showName = "\u5C55\u793A\u53D8\u91CF";
  } else if (args.clear) {
    stage.showName = "";
  } else if (args.speaker !== void 0) {
    stage.showName = String(args.speaker);
  }
}
function dialogDuration(text, delay) {
  return Array.from(text).length * Math.max(0, delay);
}

// packages/engine/src/stage/performs.ts
var mediaCommands = /* @__PURE__ */ new Set(["bgm", "playEffect", "playVideo"]);
var heldCommands = /* @__PURE__ */ new Set(["bgm", "playEffect", "pixiPerform"]);
var Performs = class {
  constructor(life, drivers, onComplete) {
    this.life = life;
    this.drivers = drivers;
    this.onComplete = onComplete;
    this.pending = /* @__PURE__ */ new Set();
    this.held = /* @__PURE__ */ new Map();
    this.resume = false;
    this.collecting = false;
    life.onDispose(() => this.cancel());
    life.onDispose(() => drivers.media?.dispose?.());
    life.onDispose(() => drivers.stage?.dispose?.());
  }
  get active() {
    return this.pending.size > 0;
  }
  duration(intent) {
    if (intent.command === "wait") {
      return Math.max(0, Number(intent.content));
    }
    if (intent.command === "say") {
      return dialogDuration(intent.content, this.drivers.textDelay ?? 0);
    }
    return Math.max(0, Number(intent.args.duration ?? 0));
  }
  // Register before calling the driver. A cached media item may finish synchronously.
  startOne(intent) {
    const { command, args } = intent;
    const duration = this.duration(intent);
    const isMedia = mediaCommands.has(command);
    const held = heldCommands.has(command);
    const key = command + ":" + String(args.id ?? "");
    const timed = duration > 0 && Number.isFinite(duration);
    const waitForDriver = command === "playVideo" && !!this.drivers.media;
    const shouldResume = command === "wait" || args.notend || args.continue || waitForDriver;
    if (shouldResume && !args.next) {
      this.resume = true;
    }
    let done = false;
    let stopTimer;
    let stopDriver;
    const pending = {
      locked: Boolean(args.nobreak || command === "playVideo" && args.skipOff),
      finish: (cancelled) => {
        if (done) {
          return;
        }
        done = true;
        this.pending.delete(pending);
        stopTimer?.();
        stopDriver?.();
        if (held) {
          this.held.delete(key);
        }
        if (cancelled || this.life.disposed) {
          return;
        }
        if (command === "say") {
          this.drivers.stage?.settleText?.();
        }
        this.completeBatch();
      }
    };
    if (held) {
      this.held.get(key)?.();
      this.held.set(key, () => pending.finish(true));
    } else {
      this.pending.add(pending);
    }
    const complete = () => pending.finish(false);
    this.drivers.onIntent?.(intent);
    if (isMedia) {
      stopDriver = this.drivers.media?.play(intent, complete);
    } else {
      stopDriver = this.drivers.stage?.start?.(intent, complete);
    }
    if (done) {
      stopDriver?.();
      return;
    }
    if (held) {
      return;
    }
    if (timed) {
      stopTimer = this.life.after(complete, duration);
    } else if (!waitForDriver) {
      complete();
    }
  }
  completeBatch() {
    if (this.active || this.collecting) {
      return;
    }
    const resume = this.resume;
    this.resume = false;
    this.onComplete(resume);
  }
  start(intents) {
    this.resumeTimer?.();
    this.resumeTimer = void 0;
    this.resume = false;
    this.collecting = true;
    try {
      for (const intent of intents) {
        if (this.life.disposed) {
          return;
        }
        this.startOne(intent);
        if (intent.command === "say" && intent.args.vocal) {
          this.startOne({
            command: "playEffect",
            content: String(intent.args.vocal),
            args: { id: "voice" }
          });
        }
      }
    } finally {
      this.collecting = false;
    }
  }
  afterCommit() {
    if (this.resume && !this.active) {
      this.resumeTimer = this.life.after(() => this.completeBatch(), 0);
    }
  }
  settle() {
    if ([...this.pending].some((item) => item.locked)) {
      return;
    }
    for (const item of [...this.pending]) {
      item.finish(false);
    }
  }
  cancel(includeHeld = true) {
    this.resumeTimer?.();
    this.resumeTimer = void 0;
    this.resume = false;
    for (const item of [...this.pending]) {
      item.finish(true);
    }
    if (includeHeld) {
      for (const stop of this.held.values()) {
        stop();
      }
      this.held.clear();
    }
  }
};

// packages/engine/src/runtime/playback.ts
var Playback = class {
  constructor(life, tick, delay) {
    this.life = life;
    this.tick = tick;
    this.delay = delay;
    this.mode = "manual";
  }
  get fast() {
    return this.mode === "fast";
  }
  get auto() {
    return this.mode === "auto";
  }
  stop() {
    this.stopTimer?.();
    this.stopTimer = void 0;
    this.mode = "manual";
  }
  set(mode, enabled) {
    if (this.mode === mode === enabled) {
      return false;
    }
    this.stop();
    if (enabled) {
      this.mode = mode;
      this.stopTimer = this.life.every(this.tick, mode === "fast" ? 45 : this.delay);
    }
    return true;
  }
};

// packages/engine/src/runtime/language.ts
function storyLanguages(entries = []) {
  const codes = /* @__PURE__ */ new Set();
  return Object.freeze(
    entries.map(({ code, label, sceneDir }) => {
      if (!code.trim() || !label.trim() || codes.has(code)) {
        throw Error("Invalid or duplicate language: " + code);
      }
      codes.add(code);
      if (sceneDir && sceneId(sceneDir + "/start.txt") !== sceneDir + "/start.txt") {
        throw Error("Invalid scene directory: " + sceneDir);
      }
      return Object.freeze({ code, label, sceneDir });
    })
  );
}
function languageFor(languages, code) {
  const item = languages.find((entry) => entry.code === code);
  if (!item) throw Error("Unknown language: " + code);
  return item;
}
function checkTranslation(original, translated) {
  const lines = translated.sentenceList;
  const aligned = original.sentenceList.length === lines.length && original.sentenceList.every((line2, index) => {
    const next = lines[index];
    if (line2.command !== next.command || line2.isLineBreakHolder !== next.isLineBreakHolder) {
      return false;
    }
    switch (commandName(line2.command)) {
      case "choose":
        return destinations(line2.content) === destinations(next.content);
      case "label":
      case "jumpLabel":
      case "changeScene":
      case "callScene":
      case "getUserInput":
        return line2.content === next.content;
      default:
        return true;
    }
  });
  if (!aligned) throw Error("Translation does not match scene " + original.sceneName);
}
function destinations(content) {
  return content.split(/(?<!\\)\|/).map((part) => part.split(/(?<!\\):/)[1]?.trim()).join("|");
}
function legacyLines(scene, cursor, count) {
  const lines = [];
  for (let index = cursor - 1; index >= 0 && lines.length < count; index--) {
    const line2 = scene.sentenceList[index];
    if (line2.isLineBreakHolder) continue;
    const command = commandName(line2.command);
    if (command === "showVars") break;
    if (command === "say") lines.unshift(index);
  }
  return lines;
}
function translateDialog(stage, scene, cursor, variables2, language) {
  const source = stage.dialogSource;
  const count = stage.currentDialogSegments.length;
  if (!count || source?.language === language || source && source.scene !== scene.sceneName) {
    return;
  }
  const lines = source?.lines ?? legacyLines(scene, cursor, count);
  if (lines.length !== count) return;
  const dialogue = (index) => {
    const sentence = scene.sentenceList[index];
    if (!sentence || commandName(sentence.command) !== "say") {
      throw Error("Invalid dialogue position in " + scene.sceneName);
    }
    return resolve(sentence, variables2);
  };
  let speaker = source?.speaker;
  const segments = lines.map((index) => {
    const { content, args } = dialogue(index);
    if (args.clear || args.speaker !== void 0) speaker = index;
    return content;
  });
  if (speaker !== void 0) {
    const { args } = dialogue(speaker);
    stage.showName = args.clear ? "" : String(args.speaker ?? "");
  }
  stage.currentDialogSegments = segments;
  stage.showText = segments.join("");
  stage.dialogSource = { scene: scene.sceneName, language, lines, speaker };
}

// packages/engine/src/runtime/advance.ts
var sequence = 0;
var forwardLimit = 1e3;
function createStory(options) {
  const life = new Lifecycle(options.clock ?? platformClock);
  const manager = new SceneManager();
  const data = manager.sceneData;
  const reader = parser();
  const languages = storyLanguages(options.languages);
  let language = options.language === void 0 ? languages[0] : languageFor(languages, options.language);
  let languageRevision = 0;
  const view = createStore({
    phase: "idle",
    language: language?.code,
    sceneId: null,
    dialog: Object.freeze([]),
    choice: null,
    input: null,
    fast: false,
    busy: false,
    error: null
  });
  const current = view.store.getSnapshot;
  let stage = emptyStage();
  const scope = () => ({
    ...saves.player.globalGameVar,
    ...stage.GameVar,
    ...data.currentLocals
  });
  const request = () => String(++sequence);
  let waiting = null;
  const playback = new Playback(life, tick, options.autoDelay ?? 900);
  const performs = new Performs(life, options, onPerformComplete);
  const intents = [];
  let active;
  let playerChanged = false;
  let dialogWasRead = false;
  let running = false;
  let started = false;
  let awaitingFirstDialog = true;
  const ready = () => !life.disposed && boot.bootState.getSnapshot().phase === "ready";
  const loader = createLoader(options, reader);
  const prepare = (id) => loader.read(id, language?.sceneDir);
  const transfer = new SceneTransfer(life, prepare, (busy, error) => {
    view.publish({ ...current(), choice: null, input: null, busy, error });
  });
  const saves = new Saves(options, life, {
    ready,
    canSave: () => started && !transfer.busy && !current().error,
    capture: () => capture(manager, stage, waiting, performs.active ? active : void 0),
    prepare,
    language: () => language?.code,
    restore(checkpoint, scene) {
      const request2 = restoredRequest(checkpoint, scene, saves.player.globalGameVar);
      if (language) localize(checkpoint, scene, language.code);
      const restored = restoreIntents(checkpoint);
      transfer.invalidate();
      playback.stop();
      performs.cancel();
      intents.length = 0;
      intents.push(...restored);
      stage = checkpoint.nowStageState;
      dialogWasRead = stage.currentDialogSegments.length > 0;
      data.currentScene = scene;
      data.currentLocals = checkpoint.sceneData.currentLocals;
      data.currentSentenceId = checkpoint.sceneData.currentSentenceId;
      data.sceneStack = checkpoint.sceneData.sceneStack;
      waiting = request2;
      awaitingFirstDialog = false;
      started = true;
      publish(false, true);
    }
  });
  const boot = createBootController(
    async (task) => {
      const scene = await loader.initialize(task, saves, language?.sceneDir);
      if (!task.cancelled) {
        data.currentScene = scene;
      }
    },
    () => view.publish({ ...current(), phase: "title" }),
    "mount" in options.source ? "manifest" : "initialize"
  );
  life.onDispose(boot.close);
  life.onDispose(loader.dispose);
  function onPerformComplete(resume) {
    if (!interactive()) {
      return;
    }
    if (resume && !waiting) {
      run();
    } else if (current().performing) {
      view.publish({ ...current(), performing: false });
    }
  }
  function localize(checkpoint, scene, code) {
    const { nowStageState: frame, sceneData: position } = checkpoint;
    const variables2 = {
      ...saves.player.globalGameVar,
      ...frame.GameVar,
      ...position.currentLocals
    };
    translateDialog(frame, scene, position.currentSentenceId, variables2, code);
    if (checkpoint.resume?.command === "say") {
      const segments = frame.currentDialogSegments;
      checkpoint.resume = {
        ...checkpoint.resume,
        content: segments[segments.length - 1] ?? ""
      };
    }
  }
  function requests(intent) {
    const choice = intent?.command === "choose" ? choiceView(request(), intent.content, intent.args, scope()) : null;
    const input = intent?.command === "getUserInput" ? inputView(request(), intent.args) : null;
    return { choice, input };
  }
  async function setLanguage(code) {
    const next = languageFor(languages, code);
    const revision = ++languageRevision;
    if (next === language) return;
    if (!ready() || transfer.busy || running || current().error)
      throw Error("Scene unavailable");
    const original = data.currentScene;
    const scene = await loader.read(original.sceneName, next.sceneDir);
    if (life.disposed || revision !== languageRevision) return;
    if (original !== data.currentScene || transfer.busy || current().error) {
      throw Error("Scene changed during language switch");
    }
    checkTranslation(original, scene);
    const frame = capture(manager, stage, waiting, active);
    localize(frame, scene, code);
    const intent = waiting ? restoredRequest(frame, scene, saves.player.globalGameVar) : null;
    const fields = requests(intent);
    const snapshot = current();
    language = next;
    data.currentScene = scene;
    stage = frame.nowStageState;
    waiting = intent;
    if (active?.command === "say") active = frame.resume;
    view.publish(
      freeze({
        ...snapshot,
        ...fields,
        language: code,
        stage: snapshot.stage && copy(stage),
        // The existing timer belongs to the old line. Show the translation in full.
        textDelay: snapshot.performing ? 0 : snapshot.textDelay,
        dialog: [...stage.currentDialogSegments]
      })
    );
  }
  function publish(ended = false, restoring = false) {
    if (life.disposed) {
      return;
    }
    const { choice, input } = requests(waiting);
    if (ended) {
      playback.stop();
    }
    const batch = intents.splice(0);
    const committed = freeze(copy(stage));
    active = batch[batch.length - 1];
    present(options, performs, committed, batch, restoring);
    if (playerChanged && !life.disposed) {
      saves.persistPlayer();
      playerChanged = false;
    }
    if (awaitingFirstDialog && batch.some((item) => item.command === "say")) {
      awaitingFirstDialog = false;
      saves.unlockScene(data.currentScene.sceneName);
      options.onUnlock?.(data.currentScene.sceneName);
    }
    view.publish(
      freeze({
        language: language?.code,
        phase: ended ? "ended" : "playing",
        sceneId: data.currentScene.sceneName,
        sentenceId: data.currentSentenceId,
        backlogLength: saves.backlogLength,
        stage: committed,
        dialog: [...stage.currentDialogSegments],
        isRead: dialogWasRead,
        textDelay: options.textDelay ?? 0,
        choice,
        input,
        fast: playback.fast,
        auto: playback.auto,
        performing: performs.active,
        busy: false,
        error: null
      })
    );
  }
  function switchScene(path2, commit, remaining) {
    transfer.begin(path2, (scene) => {
      commit();
      data.currentScene = scene;
      run(remaining);
    });
  }
  function change(path2, remaining) {
    switchScene(
      path2,
      () => {
        awaitingFirstDialog = true;
        data.currentSentenceId = 0;
      },
      remaining
    );
  }
  function returnToParent(value, remaining) {
    const frame = data.sceneStack[data.sceneStack.length - 1];
    if (!frame) {
      publish(true);
      return;
    }
    switchScene(
      frame.sceneUrl,
      () => {
        manager.popFrame();
        awaitingFirstDialog = false;
        data.currentSentenceId = frame.continueLine + 1;
        if (frame.writeReturnTo) {
          stage.GameVar[frame.writeReturnTo] = value;
        }
      },
      remaining
    );
  }
  function callScene(intent, remaining) {
    if (data.sceneStack.length >= 64) {
      throw Error("Scene stack limit 64");
    }
    const { locals, target } = callArguments(intent);
    switchScene(
      intent.content,
      () => {
        manager.pushFrame(locals, target);
        awaitingFirstDialog = true;
        data.currentSentenceId = 0;
      },
      remaining
    );
  }
  function presentChoice(intent, variables2, remaining) {
    const entries = choices(intent.content, variables2);
    if (options.preview) {
      const defaultId = String(intent.args.defaultChoose);
      const selected = entries.find((entry) => entry.id === defaultId && !entry.disabled);
      if (selected) {
        if (selected.target.endsWith(".txt")) {
          change(selected.target, remaining);
          return "stop";
        }
        data.currentSentenceId = jump(data.currentScene, selected.target);
        return "continue";
      }
    }
    waiting = intent;
    publish();
    return "stop";
  }
  function execute(intent, variables2, remaining) {
    const { command, content, args } = intent;
    switch (command) {
      case "callScene":
        callScene(intent, remaining);
        return "stop";
      case "changeScene":
        change(content, remaining);
        return "stop";
      case "return":
        returnToParent(content === "return" ? "" : evaluate(content, variables2), remaining);
        return "stop";
    }
    data.currentSentenceId++;
    switch (command) {
      case "jumpLabel":
        data.currentSentenceId = jump(data.currentScene, content);
        return "continue";
      case "label":
      case "__commment":
        return "continue";
      case "end":
        publish(true);
        return "stop";
      case "setVar":
        assignVariable(intent, variables2, {
          player: saves.player,
          locals: data.currentLocals,
          game: stage.GameVar
        });
        if (args.global) {
          playerChanged = true;
        }
        break;
      case "choose":
        return presentChoice(intent, variables2, remaining);
      case "getUserInput":
        if (options.preview) {
          stage.GameVar[content] = String(args.defaultValue ?? "");
          return "continue";
        }
        waiting = intent;
        publish();
        return "stop";
      case "say":
      case "showVars":
        updateDialog(
          stage,
          intent,
          variables2,
          language && {
            scene: data.currentScene.sceneName,
            language: language.code,
            line: data.currentSentenceId - 1
          }
        );
        if (command === "say" && !args.notend) {
          saves.remember(capture(manager, stage, null));
        }
        intents.push(intent);
        break;
      default:
        applyStage(stage, intent);
        intents.push(intent);
    }
    if (args.next) {
      return "continue";
    }
    publish();
    return "stop";
  }
  function run(remaining = forwardLimit) {
    if (!ready() || running || transfer.busy || waiting) {
      return;
    }
    running = true;
    try {
      while (remaining > 0) {
        remaining--;
        const scene = data.currentScene;
        const line2 = data.currentSentenceId;
        const sentence = scene.sentenceList[line2];
        if (!sentence) {
          returnToParent("", remaining);
          return;
        }
        const variables2 = scope();
        const intent = resolveIntent(sentence, variables2);
        if (!intent) {
          data.currentSentenceId++;
          continue;
        }
        const newlyRead = recordProgress(saves.player, scene, line2, intent);
        if (intent.command === "say" || intent.command === "showVars") {
          dialogWasRead = !newlyRead;
        }
        if (newlyRead) {
          playerChanged = true;
        }
        if (execute(intent, variables2, remaining) === "stop") {
          return;
        }
      }
      throw Error("Forward limit " + forwardLimit);
    } catch (error) {
      intents.length = 0;
      performs.cancel(false);
      view.publish({
        ...current(),
        phase: "playing",
        choice: null,
        input: null,
        busy: false,
        error: String(error)
      });
    } finally {
      running = false;
    }
  }
  function interactive() {
    return ready() && current().phase === "playing" && !running && !transfer.busy && !current().error;
  }
  function choose(id, optionId) {
    if (!interactive() || !waiting || current().choice?.requestId !== id) {
      return false;
    }
    const entry = choices(waiting.content, scope()).find(
      (e) => e.id === optionId && !e.disabled
    );
    if (!entry) {
      return false;
    }
    if (entry.target.endsWith(".txt")) {
      waiting = null;
      performs.cancel(false);
      change(entry.target, forwardLimit);
      return true;
    }
    const label = findLabel(data.currentScene, entry.target);
    if (label < 0) {
      return false;
    }
    waiting = null;
    performs.cancel(false);
    data.currentSentenceId = label;
    run();
    return true;
  }
  function submitInput(id, value) {
    if (!interactive() || !waiting || current().input?.requestId !== id) {
      return false;
    }
    const { args, content } = waiting;
    if (args.rule) {
      try {
        if (!new RegExp(String(args.rule), String(args.ruleFlag ?? "")).test(value)) {
          return false;
        }
      } catch {
        return false;
      }
    }
    stage.GameVar[content] = value || String(args.defaultValue ?? " ");
    waiting = null;
    performs.cancel(false);
    run();
    return true;
  }
  async function idle() {
    await transfer.idle();
    await saves.flush();
  }
  function tick() {
    if (!interactive() || waiting) {
      return;
    }
    if (performs.active) {
      if (playback.fast) {
        performs.settle();
      }
      return;
    }
    run();
  }
  function advance() {
    if (!interactive() || waiting) {
      return;
    }
    options.onUserAdvance?.();
    if (performs.active) {
      performs.settle();
      return;
    }
    run();
  }
  function playbackMode(mode, enabled) {
    if (!interactive() || !playback.set(mode, enabled)) {
      return;
    }
    view.publish({ ...current(), fast: playback.fast, auto: playback.auto });
  }
  let previewRevision = 0;
  async function previewScene(target) {
    if (!ready()) {
      throw Error("Engine not ready");
    }
    const revision = ++previewRevision;
    const { sceneName, sentenceId, content, variables: variables2, keepStage } = target;
    const scene = content === void 0 ? await prepare(sceneName) : reader.parse(content, sceneName, sceneName);
    if (revision !== previewRevision || !ready()) {
      return;
    }
    if (!Number.isSafeInteger(sentenceId) || sentenceId < 0 || sentenceId >= scene.sentenceList.length) {
      throw Error("Invalid preview position");
    }
    transfer.invalidate();
    playback.stop();
    performs.cancel();
    intents.length = 0;
    waiting = null;
    started = true;
    manager.resetScene();
    data.currentScene = scene;
    data.currentSentenceId = sentenceId;
    if (!keepStage) {
      stage = emptyStage();
    }
    Object.assign(stage.GameVar, variables2);
    run();
    await idle();
  }
  return {
    ...view.store,
    languages,
    setLanguage,
    previewScene: options.editor ? previewScene : void 0,
    get resources() {
      return loader.catalog;
    },
    boot: boot.boot,
    bootState: boot.bootState,
    async start() {
      if (!ready()) {
        throw Error("Engine not ready");
      }
      if (!started) {
        started = true;
        run();
      }
      await idle();
    },
    advance,
    choose,
    submitInput,
    idle,
    ...saves.actions,
    retryScene: () => transfer.retry(),
    setFast: (enabled) => playbackMode("fast", enabled),
    setAuto: (enabled) => playbackMode("auto", enabled),
    dispose() {
      view.close();
      return life.close();
    }
  };
}

// packages/engine/src/session/factory.ts
function createEngine(options) {
  return "createRuntime" in options ? createHostedEngine(options) : createStory(options);
}

// packages/engine/src/resources/manifest.ts
var defaults = {
  packedBytes: 128 * 1024 * 1024,
  unpackedBytes: 256 * 1024 * 1024,
  totalBytes: 2 * 1024 * 1024 * 1024,
  files: 5e4,
  packs: 4096
};
function invalid2(detail) {
  throw new BootError("manifest", "Invalid manifest: " + detail, void 0, false);
}
function object(value) {
  if (!value || Array.isArray(value) || typeof value !== "object") {
    invalid2("object");
  }
  return value;
}
function bytes(value, limit) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0 || value > limit) {
    invalid2("byte range");
  }
  return value;
}
function identifier(value) {
  if (typeof value !== "string" || !value.trim() || value.length > 1024) {
    invalid2("identifier");
  }
  return value;
}
function path(value) {
  const name = identifier(value);
  if (name.trim() !== name || /[:\\?#%\u0000-\u001f]/.test(name)) {
    invalid2("unsafe path " + name);
  }
  if (name.split("/").some((part) => !part || part === "." || part === "..")) {
    invalid2(name);
  }
  return name;
}
function parseFiles(value, size, ids, limit) {
  if (!Array.isArray(value) || !value.length || value.length + ids.size > limit) {
    invalid2("files");
  }
  const files = value.map((item) => {
    const file = object(item);
    const id = path(file.id);
    const key = id.normalize().toLowerCase();
    if (ids.has(key)) {
      invalid2("duplicate file " + id);
    }
    ids.add(key);
    const offset = bytes(file.offset, size);
    const length = bytes(file.size, size - offset);
    return { id, offset, size: length, mime: identifier(file.mime) };
  });
  let end = 0;
  for (const file of [...files].sort((a, b) => a.offset - b.offset)) {
    if (file.offset < end && file.size) {
      invalid2("overlap " + file.id);
    }
    end = Math.max(end, file.offset + file.size);
  }
  return files;
}
function parseManifest(input, gameId, limits = {}) {
  const raw = object(input);
  const max = { ...defaults, ...limits };
  for (const limit of Object.values(max)) {
    bytes(limit, Number.MAX_SAFE_INTEGER);
  }
  identifier(gameId);
  if (raw.schemaVersion !== 1) {
    invalid2("schemaVersion");
  }
  if (raw.gameId !== void 0 && raw.gameId !== gameId) {
    invalid2("gameId");
  }
  if (raw.preload !== void 0 && raw.preload !== "all") {
    invalid2("preload");
  }
  if (!Array.isArray(raw.packs) || !raw.packs.length || raw.packs.length > max.packs) {
    invalid2("packs");
  }
  const packIds = /* @__PURE__ */ new Set();
  const fileIds = /* @__PURE__ */ new Set();
  let total = 0;
  const packs = raw.packs.map((item) => {
    const pack = object(item);
    const id = identifier(pack.id);
    if (packIds.has(id)) {
      invalid2("duplicate pack " + id);
    }
    packIds.add(id);
    const codec = pack.codec;
    if (codec !== "gzip" && codec !== "raw") {
      invalid2("codec");
    }
    const packedBytes = bytes(pack.packedBytes, max.packedBytes);
    const unpackedBytes = bytes(pack.unpackedBytes, max.unpackedBytes);
    if (codec === "raw" && packedBytes !== unpackedBytes) {
      invalid2("raw size");
    }
    total += unpackedBytes;
    if (total > max.totalBytes) {
      invalid2("total size");
    }
    const sha256 = identifier(pack.sha256).toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(sha256)) {
      invalid2("sha256");
    }
    return {
      id,
      path: path(pack.path),
      codec,
      packedBytes,
      unpackedBytes,
      sha256,
      files: parseFiles(pack.files, unpackedBytes, fileIds, max.files)
    };
  });
  const base = identifier(raw.base ?? "./");
  const relative = base.replace(/^\.\//, "").replace(/\/$/, "");
  if (relative) {
    path(relative);
  }
  if (base.startsWith("/") || !base.endsWith("/")) {
    invalid2("base");
  }
  return {
    schemaVersion: 1,
    gameId,
    release: identifier(raw.release),
    base,
    preload: "all",
    packs
  };
}
function cacheKey(gameId, pack) {
  return JSON.stringify([
    1,
    gameId,
    pack.sha256,
    pack.codec,
    pack.packedBytes,
    pack.unpackedBytes,
    pack.files
  ]);
}

// packages/engine/src/resources/catalog.ts
function catalog(files, urls, activate) {
  const leases = /* @__PURE__ */ new Map();
  function get(id) {
    const file = files.get(id);
    if (!file) {
      throw Error("Missing resource: " + id);
    }
    return file;
  }
  return {
    activate,
    has: (id) => files.has(id),
    async readText(id) {
      return get(id).text();
    },
    async readJson(id) {
      return JSON.parse(await get(id).text());
    },
    acquireUrl(id) {
      const file = get(id);
      let entry = leases.get(id);
      if (!entry) {
        entry = { url: urls.create(file), references: 0 };
        leases.set(id, entry);
      }
      entry.references++;
      let released = false;
      return {
        url: entry.url,
        release() {
          if (released || !entry || !leases.has(id)) {
            return;
          }
          released = true;
          entry.references--;
          if (!entry.references) {
            urls.revoke(entry.url);
            leases.delete(id);
          }
        }
      };
    },
    dispose() {
      for (const entry of leases.values()) {
        urls.revoke(entry.url);
      }
      leases.clear();
      files.clear();
    }
  };
}

// packages/engine/src/resources/queue.ts
async function runQueue(items, concurrency, task, process) {
  let index = 0;
  let stopped = false;
  async function worker() {
    while (!stopped && index < items.length) {
      task.assertCurrent();
      const item = items[index++];
      try {
        await process(item);
      } catch (error) {
        stopped = true;
        throw error;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
}
function serialDecoder() {
  let tail = Promise.resolve();
  return function schedule(decode) {
    const result = tail.then(decode);
    tail = result.then(
      () => {
      },
      () => {
      }
    );
    return result;
  };
}

// packages/engine/src/resources/preparePack.ts
var Preparation = class {
  constructor(drivers, task, url, base, missing, decode) {
    this.drivers = drivers;
    this.task = task;
    this.url = url;
    this.base = base;
    this.missing = missing;
    this.decode = decode;
    this.received = /* @__PURE__ */ new Map();
    this.verified = 0;
    this.completed = 0;
    this.total = missing.reduce((bytes2, pack) => bytes2 + pack.packedBytes, 0);
  }
  progress(pack, received) {
    this.task.assertCurrent();
    if (!Number.isSafeInteger(received) || received < 0 || received > pack.packedBytes) {
      throw Error("Invalid download byte count");
    }
    const previous = this.received.get(pack.id) ?? 0;
    this.completed += received - previous;
    this.received.set(pack.id, received);
    this.task.report({
      phase: "download",
      unit: "bytes",
      packId: pack.id,
      completed: this.completed,
      total: this.total
    });
  }
  async download(pack) {
    const { task, drivers } = this;
    const retries = Math.min(3, Math.max(0, drivers.retries ?? 1));
    let attempt = 0;
    while (true) {
      let phase = "download";
      this.progress(pack, 0);
      try {
        const blob = await drivers.download(
          this.url,
          this.base,
          pack,
          task,
          (count) => this.progress(pack, count)
        );
        task.assertCurrent();
        if (blob.size !== pack.packedBytes) {
          throw Error("Incomplete download");
        }
        this.progress(pack, blob.size);
        phase = "verify";
        task.report({
          phase,
          packId: pack.id,
          completed: this.verified,
          total: this.missing.length,
          unit: "packs"
        });
        if (await drivers.digest(blob) !== pack.sha256) {
          throw Error("SHA-256 mismatch");
        }
        task.assertCurrent();
        this.verified++;
        task.report({
          phase,
          packId: pack.id,
          completed: this.verified,
          total: this.missing.length,
          unit: "packs"
        });
        return blob;
      } catch (error) {
        task.assertCurrent();
        if (attempt >= retries || error instanceof BootError) {
          if (error instanceof BootError) {
            throw error;
          }
          throw new BootError(phase, String(error), pack.id);
        }
        attempt++;
        this.progress(pack, 0);
        await drivers.backoff?.(task, attempt);
      }
    }
  }
  async prepare(pack) {
    const packed = await this.download(pack);
    return this.decode(async () => {
      this.task.assertCurrent();
      const progress = (completed) => {
        this.task.assertCurrent();
        if (!Number.isSafeInteger(completed) || completed < 0 || completed > pack.unpackedBytes) {
          throw Error("Invalid output byte count");
        }
        this.task.report({
          phase: "unpack",
          packId: pack.id,
          completed,
          total: pack.unpackedBytes,
          unit: "bytes"
        });
      };
      try {
        progress(0);
        const raw = pack.codec === "raw" ? packed : await this.drivers.unpack(packed, pack, this.task, progress);
        this.task.assertCurrent();
        if (raw.size !== pack.unpackedBytes) {
          throw Error("Invalid unpacked size");
        }
        progress(raw.size);
        return pack.files.map((file) => raw.slice(file.offset, file.offset + file.size, file.mime));
      } catch (error) {
        if (error instanceof BootError) {
          throw error;
        }
        throw new BootError("unpack", String(error), pack.id);
      }
    });
  }
};

// packages/engine/src/resources/index.ts
async function readCachedPack(drivers, pack, key) {
  try {
    const blobs = await drivers.cache.read(key);
    if (!blobs || blobs.length !== pack.files.length) {
      return null;
    }
    const complete = pack.files.every((file, index) => blobs[index]?.size === file.size);
    return complete ? blobs : null;
  } catch (error) {
    throw new BootError("cache", String(error), pack.id);
  }
}
function createPackSource(drivers) {
  const concurrency = drivers.concurrency ?? 2;
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 8) {
    throw Error("Expected concurrency between 1 and 8");
  }
  if (drivers.retries !== void 0 && !Number.isInteger(drivers.retries)) {
    throw Error("Expected integer retries");
  }
  return {
    gameId: drivers.gameId,
    async mount(task) {
      const { data, url } = await drivers.manifest(task);
      task.assertCurrent();
      const manifest = parseManifest(data, drivers.gameId, drivers.limits);
      const files = /* @__PURE__ */ new Map();
      const keys = manifest.packs.map((pack) => cacheKey(manifest.gameId, pack));
      const missing = [];
      function index(pack, blobs) {
        pack.files.forEach((file, i) => files.set(file.id, blobs[i]));
      }
      task.report({ phase: "cache", completed: 0 });
      for (const [i, pack] of manifest.packs.entries()) {
        task.assertCurrent();
        const blobs = await readCachedPack(drivers, pack, keys[i]);
        task.assertCurrent();
        if (blobs) {
          index(pack, blobs);
        } else {
          missing.push(pack);
        }
      }
      const preparation = new Preparation(
        drivers,
        task,
        url,
        manifest.base,
        missing,
        serialDecoder()
      );
      await runQueue(missing, concurrency, task, async (pack) => {
        const blobs = await preparation.prepare(pack);
        task.assertCurrent();
        try {
          await drivers.cache.write(cacheKey(manifest.gameId, pack), blobs, task);
        } catch (error) {
          throw new BootError("cache", String(error), pack.id);
        }
        task.assertCurrent();
        index(pack, blobs);
      });
      task.assertCurrent();
      task.report({ phase: "mount", completed: files.size, total: files.size, unit: "files" });
      return catalog(files, drivers.urls, async () => {
        task.assertCurrent();
        try {
          await drivers.cache.activate(manifest, keys, task);
        } catch (error) {
          throw new BootError("mount", String(error));
        }
      });
    }
  };
}

// packages/engine/src/browser/indexedDb.ts
function database(name, stores) {
  async function open() {
    return new Promise((resolve2, reject) => {
      const request = indexedDB.open(name);
      request.onupgradeneeded = () => {
        for (const store of stores) {
          request.result.createObjectStore(store);
        }
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve2(request.result);
    });
  }
  return async function transaction(store, mode, issue, task) {
    const db = await open();
    try {
      task?.assertCurrent();
      return await new Promise((resolve2, reject) => {
        const tx = db.transaction(store, mode);
        const request = issue(tx.objectStore(store));
        const off = task?.onCancel(() => {
          try {
            tx.abort();
          } catch {
          }
        });
        tx.oncomplete = () => {
          off?.();
          resolve2(request.result);
        };
        tx.onabort = () => {
          off?.();
          reject(tx.error ?? Error("Storage transaction aborted"));
        };
      });
    } finally {
      db.close();
    }
  };
}
function indexedPackCache(name = "openvn-resource-v1") {
  const transaction = database(name, ["packs", "active"]);
  return {
    async read(key) {
      const record2 = await transaction("packs", "readonly", (store) => store.get(key));
      if (!record2?.complete || !Array.isArray(record2.files)) {
        return null;
      }
      if (!record2.files.every((file) => file instanceof Blob)) {
        return null;
      }
      return record2.files;
    },
    async write(key, files, task) {
      const record2 = { complete: true, files };
      await transaction("packs", "readwrite", (store) => store.put(record2, key), task);
    },
    async activate(manifest, keys, task) {
      const version = { release: manifest.release, keys };
      await transaction(
        "active",
        "readwrite",
        (store) => store.put(version, manifest.gameId),
        task
      );
    }
  };
}
function indexedStorage(name = "localforage", table = "keyvaluepairs") {
  const transaction = database(name, [table]);
  return {
    async keys() {
      const keys = await transaction(table, "readonly", (store) => store.getAllKeys());
      return keys.filter((key) => typeof key === "string");
    },
    getItem: (key) => transaction(table, "readonly", (store) => store.get(key)),
    setItem: (key, value) => transaction(table, "readwrite", (store) => store.put(value, key)),
    async removeItem(key) {
      await transaction(table, "readwrite", (store) => store.delete(key));
    }
  };
}

// packages/engine/src/browser/streams.ts
async function readLimited(stream, limit, task, report) {
  const reader = stream.getReader();
  const cancel = () => {
    void reader.cancel().catch(() => {
    });
  };
  const unsubscribe = task.onCancel(cancel);
  const chunks = [];
  let total = 0;
  let lastReport = -Infinity;
  try {
    while (true) {
      task.assertCurrent();
      const chunk = await reader.read();
      task.assertCurrent();
      if (chunk.done) {
        break;
      }
      total += chunk.value.byteLength;
      if (total > limit) {
        throw Error("Stream exceeds byte limit " + limit);
      }
      chunks.push(chunk.value);
      const now = performance.now();
      if (now - lastReport >= 50) {
        report?.(total);
        lastReport = now;
      }
    }
    return new Blob(chunks);
  } catch (error) {
    cancel();
    throw error;
  } finally {
    unsubscribe();
    reader.releaseLock();
  }
}
async function fetchBlob(url, limit, task, timeout, progress) {
  task.assertCurrent();
  const controller = new AbortController();
  const abort = () => controller.abort();
  const off = task.onCancel(abort);
  const timer = setTimeout(abort, timeout);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      credentials: "omit",
      cache: "no-store"
    });
    if (!response.ok || !response.body) {
      controller.abort();
      throw Error("Cannot fetch " + url.pathname + " (HTTP " + response.status + ")");
    }
    const blob = await readLimited(response.body, limit, task, progress);
    return { blob, url: response.url };
  } finally {
    clearTimeout(timer);
    off();
  }
}

// packages/engine/src/browser/index.ts
function trustedUrl(path2, base) {
  const url = new URL(path2, base);
  if (location.protocol === "app:" && location.host === "game" && url.protocol === "app:" && url.host === "game") return url;
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    throw new BootError("manifest", "HTTPS required outside localhost", void 0, false);
  }
  return url;
}
function createBrowserResources(options) {
  const timeout = options.timeoutMs ?? 3e4;
  return createBrowserPackSource({
    ...options,
    async manifest(task) {
      const address = trustedUrl(options.manifestUrl, document.baseURI);
      const { blob, url } = await fetchBlob(address, 8 * 1024 * 1024, task, timeout);
      trustedUrl(url, document.baseURI);
      return { data: JSON.parse(await blob.text()), url };
    },
    async download(url, base, pack, task, progress) {
      const address = trustedUrl(pack.path, new URL(base, url).href);
      const { blob } = await fetchBlob(address, pack.packedBytes, task, timeout, progress);
      return blob;
    }
  });
}
function createBrowserPackSource(options) {
  return createPackSource({
    ...options,
    cache: options.cache ?? indexedPackCache(),
    urls: {
      create: (blob) => URL.createObjectURL(blob),
      revoke: (url) => URL.revokeObjectURL(url)
    },
    async digest(blob) {
      const input = await blob.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", input);
      return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(
        ""
      );
    },
    async unpack(blob, pack, task, progress) {
      if (typeof DecompressionStream === "undefined") {
        throw new BootError("unpack", "Native gzip decoder unavailable", pack.id, false);
      }
      const stream = blob.stream().pipeThrough(new DecompressionStream("gzip"));
      return readLimited(stream, pack.unpackedBytes, task, progress);
    },
    backoff(task, attempt) {
      return new Promise((resolve2) => {
        const timer = setTimeout(() => {
          off();
          resolve2();
        }, 150 * 2 ** (attempt - 1));
        const off = task.onCancel(() => {
          clearTimeout(timer);
          resolve2();
        });
      });
    }
  });
}
export {
  createBrowserResources,
  createEngine,
  indexedStorage
};
