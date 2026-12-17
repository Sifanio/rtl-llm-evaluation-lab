module check(input [3:0] a, b, output ok);
  wire [3:0] y;
  dut impl(a,b,y);
  wire [4:0] total = {1'b0,a} + {1'b0,b};
  assign ok = (y == (total > 15 ? 4'd15 : total[3:0]));
endmodule
