module dut(input clk, reset, a, output reg pulse);
  reg previous;
  always @(posedge clk) begin
    if (reset) begin
      previous <= 0;
      pulse <= 0;
    end else begin
      previous <= a;
      pulse <= a & ~previous;
    end
  end
endmodule
