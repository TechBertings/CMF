import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const ShippingCondition = () => {
  const config = {
    tableName: 'ShippingCondition',
    title: 'Shipping Condition',
    singularTitle: '',
    codePrefix: 'SC',
    codeField: 'ShippingConditionCode',
    nameField: 'ShippingCondition',
    placeholder: 'e.g., DAMAGE '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default ShippingCondition;