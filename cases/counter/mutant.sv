module dut(input clk, reset, en, output reg [3:0] y);
  always @(posedge clk)
    if (en) y <= y + 1'b1;
    else if (reset) y <= 0;
endmodule
