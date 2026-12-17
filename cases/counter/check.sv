module check(input clk, reset, en, output ok);
  wire [3:0] y;
  reg [3:0] expected;
  dut impl(clk,reset,en,y);
  always @(posedge clk)
    expected <= reset ? 4'd0 : en ? expected + 4'd1 : expected;
  assign ok = (y == expected);
endmodule
