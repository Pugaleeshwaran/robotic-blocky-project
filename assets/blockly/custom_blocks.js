// JS generators
if (Blockly && Blockly.JavaScript) {
  Blockly.JavaScript['move_forward'] = function(block) {
    const dir = block.getFieldValue('DIRECTION');
    const dist = block.getFieldValue('DISTANCE');
    return `console.log("MOVE ${dir} ${dist} cm");\n`;
  };
  Blockly.JavaScript['turn_left'] = function(block) {
    const t = block.getFieldValue('TURN');
    const r = block.getFieldValue('ROT');
    return `console.log("TURN ${t} ${r} rotations");\n`;
  };
}

// Python generators
if (Blockly && Blockly.Python) {
  Blockly.Python['move_forward'] = function(block) {
    const dir = block.getFieldValue('DIRECTION').toLowerCase();
    const dist = block.getFieldValue('DISTANCE');
    return `move("${dir}", ${dist})\n`;
  };
  Blockly.Python['turn_left'] = function(block) {
    const t = block.getFieldValue('TURN').toLowerCase();
    const r = block.getFieldValue('ROT');
    return `turn("${t}", ${r})\n`;
  };
}
